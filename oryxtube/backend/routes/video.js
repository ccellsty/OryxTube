const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Video = require('../models/Video');
const User = require('../models/User');
const auth = require('../middleware/auth');
const videoProcessor = require('../utils/videoProcessor');
const router = express.Router();

const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/videos';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const thumbnailStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/thumbnails';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const videoUpload = multer({ 
  storage: videoStorage,
  limits: {
    fileSize: 500 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed!'), false);
    }
  }
});

const thumbnailUpload = multer({ 
  storage: thumbnailStorage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

const processVideoAsync = async (videoId, videoPath) => {
  try {
    const video = await Video.findById(videoId);
    if (!video) return;

    video.processingStatus = 'processing';
    await video.save();

    const results = await videoProcessor.processVideo(videoPath, videoId);

    video.duration = results.durations.original;
    video.thumbnails = results.thumbnails;
    video.qualities = results.qualities;
    video.hasHLS = true;
    video.processingStatus = 'completed';
    video.thumbnailUrl = results.thumbnails[0];

    video.searchKeywords = [
      ...video.title.toLowerCase().split(' '),
      ...video.tags,
      ...video.description.toLowerCase().split(' ').slice(0, 20)
    ].filter((word, index, array) => 
      word.length > 2 && array.indexOf(word) === index
    );

    await video.save();

    await User.findByIdAndUpdate(video.owner, {
      $inc: { totalVideos: 1 }
    });

  } catch (error) {
    console.error('Video processing error:', error);
    await Video.findByIdAndUpdate(videoId, {
      processingStatus: 'failed'
    });
  }
};

router.post('/upload', auth, 
  videoUpload.single('video'), 
  thumbnailUpload.single('thumbnail'), 
  async (req, res) => {
    try {
      const { title, description, tags, category, visibility } = req.body;

      const video = await Video.create({
        title,
        description,
        videoUrl: `/uploads/videos/${req.files.video[0].filename}`,
        thumbnailUrl: `/uploads/thumbnails/${req.files.thumbnail[0].filename}`,
        duration: 0,
        owner: req.user.id,
        tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
        category,
        visibility,
        processingStatus: 'processing'
      });

      processVideoAsync(video._id, req.files.video[0].path);

      res.status(201).json({
        status: 'success',
        data: {
          video: {
            ...video.toObject(),
            processingStatus: 'processing'
          }
        }
      });

    } catch (error) {
      res.status(400).json({
        error: error.message
      });
    }
  }
);

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const videos = await Video.find({ visibility: 'public' })
      .populate('owner', 'username channelName profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments({ visibility: 'public' });

    res.json({
      status: 'success',
      data: {
        videos,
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

router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('owner', 'username channelName profilePicture subscribers')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'username channelName profilePicture'
        }
      });

    if (!video) {
      return res.status(404).json({
        error: 'Video not found'
      });
    }

    video.views += 1;
    await video.save();

    if (req.user) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: {
          watchHistory: {
            video: video._id,
            watchedAt: new Date()
          }
        }
      });
    }

    res.json({
      status: 'success',
      data: {
        video
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.post('/:id/like', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    
    if (!video) {
      return res.status(404).json({
        error: 'Video not found'
      });
    }

    const hasLiked = video.likes.includes(req.user.id);
    const hasDisliked = video.dislikes.includes(req.user.id);

    if (hasLiked) {
      video.likes.pull(req.user.id);
    } else {
      video.likes.push(req.user.id);
      if (hasDisliked) {
        video.dislikes.pull(req.user.id);
      }
    }

    await video.save();

    res.json({
      status: 'success',
      data: {
        likes: video.likes.length,
        dislikes: video.dislikes.length,
        userAction: hasLiked ? 'none' : 'like'
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.post('/:id/dislike', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    
    if (!video) {
      return res.status(404).json({
        error: 'Video not found'
      });
    }

    const hasLiked = video.likes.includes(req.user.id);
    const hasDisliked = video.dislikes.includes(req.user.id);

    if (hasDisliked) {
      video.dislikes.pull(req.user.id);
    } else {
      video.dislikes.push(req.user.id);
      if (hasLiked) {
        video.likes.pull(req.user.id);
      }
    }

    await video.save();

    res.json({
      status: 'success',
      data: {
        likes: video.likes.length,
        dislikes: video.dislikes.length,
        userAction: hasDisliked ? 'none' : 'dislike'
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;