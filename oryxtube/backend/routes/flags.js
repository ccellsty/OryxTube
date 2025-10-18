const express = require('express');
const Video = require('../models/Video');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/video/:videoId', auth, async (req, res) => {
  try {
    const { reason } = req.body;
    const videoId = req.params.videoId;
    const userId = req.user.id;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        error: 'Video not found'
      });
    }

    const alreadyFlagged = video.flaggedBy.some(flag => 
      flag.user.toString() === userId
    );

    if (alreadyFlagged) {
      return res.status(400).json({
        error: 'You have already flagged this video'
      });
    }

    video.flaggedBy.push({
      user: userId,
      reason,
      createdAt: new Date()
    });

    const flagCount = video.flaggedBy.length;
    if (flagCount >= 3) {
      video.moderationStatus = 'flagged';
    }

    await video.save();

    res.json({
      status: 'success',
      data: {
        flagged: true,
        flagCount
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.post('/comment/:commentId', auth, async (req, res) => {
  try {
    const { reason } = req.body;
    const commentId = req.params.commentId;
    const userId = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        error: 'Comment not found'
      });
    }

    const alreadyFlagged = comment.flaggedBy.some(flag => 
      flag.user.toString() === userId
    );

    if (alreadyFlagged) {
      return res.status(400).json({
        error: 'You have already flagged this comment'
      });
    }

    comment.flaggedBy.push({
      user: userId,
      reason,
      createdAt: new Date()
    });

    comment.moderationStatus = 'flagged';

    await comment.save();

    res.json({
      status: 'success',
      data: {
        flagged: true
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;