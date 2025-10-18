const express = require('express');
const Comment = require('../models/Comment');
const Video = require('../models/Video');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/:videoId', auth, async (req, res) => {
  try {
    const { content, parentComment } = req.body;
    const videoId = req.params.videoId;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        error: 'Video not found'
      });
    }

    const comment = await Comment.create({
      content,
      author: req.user.id,
      video: videoId,
      parentComment: parentComment || null
    });

    video.comments.push(comment._id);
    await video.save();

    await comment.populate('author', 'username channelName profilePicture');

    res.status(201).json({
      status: 'success',
      data: {
        comment
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/video/:videoId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({
      video: req.params.videoId,
      parentComment: null,
      moderationStatus: 'approved'
    })
    .populate('author', 'username channelName profilePicture')
    .populate({
      path: 'replies',
      populate: {
        path: 'author',
        select: 'username channelName profilePicture'
      }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const total = await Comment.countDocuments({
      video: req.params.videoId,
      parentComment: null,
      moderationStatus: 'approved'
    });

    res.json({
      status: 'success',
      data: {
        comments,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.post('/:commentId/like', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({
        error: 'Comment not found'
      });
    }

    const hasLiked = comment.likes.includes(req.user.id);

    if (hasLiked) {
      comment.likes.pull(req.user.id);
    } else {
      comment.likes.push(req.user.id);
      comment.dislikes.pull(req.user.id);
    }

    await comment.save();

    res.json({
      status: 'success',
      data: {
        likes: comment.likes.length,
        dislikes: comment.dislikes.length,
        userAction: hasLiked ? 'none' : 'like'
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.delete('/:commentId', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({
        error: 'Comment not found'
      });
    }

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'You can only delete your own comments'
      });
    }

    await Comment.findByIdAndDelete(req.params.commentId);

    res.json({
      status: 'success',
      data: null
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;