const express = require('express');
const User = require('../models/User');
const Video = require('../models/Video');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/:channelId', async (req, res) => {
  try {
    const user = await User.findOne({
      $or: [
        { _id: req.params.channelId },
        { username: req.params.channelId }
      ]
    })
    .select('-password -email')
    .populate('subscribers.user', 'username channelName profilePicture');

    if (!user) {
      return res.status(404).json({
        error: 'Channel not found'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const videos = await Video.find({ 
      owner: user._id, 
      visibility: 'public' 
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const totalVideos = await Video.countDocuments({ 
      owner: user._id, 
      visibility: 'public' 
    });

    res.json({
      status: 'success',
      data: {
        channel: user,
        videos,
        pagination: {
          current: page,
          pages: Math.ceil(totalVideos / limit),
          total: totalVideos
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/:channelId/videos', async (req, res) => {
  try {
    const user = await User.findOne({
      $or: [
        { _id: req.params.channelId },
        { username: req.params.channelId }
      ]
    });

    if (!user) {
      return res.status(404).json({
        error: 'Channel not found'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const sort = req.query.sort || 'newest';

    let sortOptions = {};
    switch (sort) {
      case 'popular':
        sortOptions = { views: -1 };
        break;
      case 'oldest':
        sortOptions = { createdAt: 1 };
        break;
      default:
        sortOptions = { createdAt: -1 };
    }

    const videos = await Video.find({ 
      owner: user._id, 
      visibility: 'public' 
    })
    .sort(sortOptions)
    .skip(skip)
    .limit(limit);

    const total = await Video.countDocuments({ 
      owner: user._id, 
      visibility: 'public' 
    });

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

module.exports = router;