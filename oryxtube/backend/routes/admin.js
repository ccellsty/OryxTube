const express = require('express');
const User = require('../models/User');
const Video = require('../models/Video');
const Comment = require('../models/Comment');
const { requireAdmin } = require('../middleware/adminAuth');
const router = express.Router();

router.get('/dashboard', requireAdmin(), async (req, res) => {
  try {
    const [
      totalUsers,
      totalVideos,
      totalComments,
      pendingModeration,
      flaggedContent,
      newUsersToday,
      newVideosToday
    ] = await Promise.all([
      User.countDocuments(),
      Video.countDocuments(),
      Comment.countDocuments(),
      Video.countDocuments({ moderationStatus: 'pending' }),
      Video.countDocuments({ moderationStatus: 'flagged' }),
      User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }),
      Video.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      })
    ]);

    const recentActivities = await Video.find({
      moderationStatus: { $in: ['pending', 'flagged'] }
    })
    .populate('owner', 'username channelName')
    .sort({ createdAt: -1 })
    .limit(10);

    const systemHealth = {
      database: 'healthy',
      storage: 'healthy',
      processing: 'healthy'
    };

    res.json({
      status: 'success',
      data: {
        statistics: {
          totalUsers,
          totalVideos,
          totalComments,
          pendingModeration,
          flaggedContent,
          newUsersToday,
          newVideosToday
        },
        recentActivities,
        systemHealth
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/users', requireAdmin(['manage_users']), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search;
    const role = req.query.role;
    const status = req.query.status;

    let filter = {};
    
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { channelName: { $regex: search, $options: 'i' } }
      ];
    }

    if (role) {
      filter.role = role;
    }

    if (status === 'banned') {
      filter.isBanned = true;
    } else if (status === 'active') {
      filter.isBanned = false;
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        users,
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

router.patch('/users/:userId', requireAdmin(['manage_users']), async (req, res) => {
  try {
    const { role, permissions, isBanned, banReason, bannedUntil } = req.body;
    const userId = req.params.userId;

    if (userId === req.user.id) {
      return res.status(400).json({
        error: 'You cannot modify your own account'
      });
    }

    const updateData = {};
    if (role) updateData.role = role;
    if (permissions) updateData.permissions = permissions;
    if (isBanned !== undefined) updateData.isBanned = isBanned;
    if (banReason) updateData.banReason = banReason;
    if (bannedUntil) updateData.bannedUntil = bannedUntil;

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        moderationActions: {
          action: 'user_updated',
          targetType: 'user',
          targetId: userId,
          reason: `Updated role to ${role} and permissions`
        }
      }
    });

    res.json({
      status: 'success',
      data: {
        user
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/videos/moderation', requireAdmin(['manage_videos']), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status || 'pending';

    const filter = { moderationStatus: status };
    
    if (status === 'flagged') {
      filter['flaggedBy.0'] = { $exists: true };
    }

    const videos = await Video.find(filter)
      .populate('owner', 'username channelName profilePicture')
      .populate('flaggedBy.user', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments(filter);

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

router.post('/videos/:videoId/moderate', requireAdmin(['manage_videos']), async (req, res) => {
  try {
    const { action, reason, note, ageRestricted } = req.body;
    const videoId = req.params.videoId;
    const moderatorId = req.user.id;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        error: 'Video not found'
      });
    }

    const updateData = {
      moderationStatus: action
    };

    if (action === 'removed') {
      updateData.removedAt = new Date();
      updateData.removalReason = reason;
      updateData.removedBy = moderatorId;
    } else if (action === 'approved') {
      updateData.moderatedAt = new Date();
    }

    if (ageRestricted !== undefined) {
      updateData.ageRestricted = ageRestricted;
    }

    if (note) {
      updateData.$push = {
        moderationNotes: {
          moderator: moderatorId,
          note,
          action,
          createdAt: new Date()
        }
      };
    }

    const updatedVideo = await Video.findByIdAndUpdate(
      videoId,
      updateData,
      { new: true }
    ).populate('owner', 'username channelName');

    await User.findByIdAndUpdate(moderatorId, {
      $push: {
        moderationActions: {
          action: `video_${action}`,
          targetType: 'video',
          targetId: videoId,
          reason: reason || note
        }
      }
    });

    res.json({
      status: 'success',
      data: {
        video: updatedVideo
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/comments/moderation', requireAdmin(['manage_comments']), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({
      $or: [
        { moderationStatus: 'flagged' },
        { 'flaggedBy.0': { $exists: true } }
      ]
    })
    .populate('author', 'username channelName')
    .populate('video', 'title')
    .populate('flaggedBy.user', 'username')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const total = await Comment.countDocuments({
      $or: [
        { moderationStatus: 'flagged' },
        { 'flaggedBy.0': { $exists: true } }
      ]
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

router.post('/comments/:commentId/moderate', requireAdmin(['manage_comments']), async (req, res) => {
  try {
    const { action, reason } = req.body;
    const commentId = req.params.commentId;
    const moderatorId = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        error: 'Comment not found'
      });
    }

    const updateData = {
      moderationStatus: action
    };

    if (action === 'removed') {
      updateData.removedAt = new Date();
      updateData.removalReason = reason;
      updateData.removedBy = moderatorId;
    }

    const updatedComment = await Comment.findByIdAndUpdate(
      commentId,
      updateData,
      { new: true }
    ).populate('author', 'username channelName');

    await User.findByIdAndUpdate(moderatorId, {
      $push: {
        moderationActions: {
          action: `comment_${action}`,
          targetType: 'comment',
          targetId: commentId,
          reason
        }
      }
    });

    res.json({
      status: 'success',
      data: {
        comment: updatedComment
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/analytics', requireAdmin(['view_analytics']), async (req, res) => {
  try {
    const period = req.query.period || '7d';
    const days = parseInt(period) || 7;

    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    const videoUploads = await Video.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    const popularCategories = await Video.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalViews: { $sum: '$views' }
        }
      },
      {
        $sort: { totalViews: -1 }
      },
      {
        $limit: 10
      }
    ]);

    const moderationStats = await Video.aggregate([
      {
        $group: {
          _id: '$moderationStatus',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      status: 'success',
      data: {
        userGrowth,
        videoUploads,
        popularCategories,
        moderationStats
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/settings', requireAdmin(['system_settings']), async (req, res) => {
  try {
    const settings = {
      site: {
        name: 'OryxTube',
        description: 'Your video sharing platform',
        allowRegistrations: true,
        requireEmailVerification: false,
        maxVideoSize: 500,
        allowedVideoFormats: ['mp4', 'mov', 'avi', 'mkv']
      },
      moderation: {
        autoFlagSuspicious: true,
        preModerateNewUsers: false,
        maxFlagsBeforeRemoval: 3,
        notifyOnFlag: true
      },
      upload: {
        maxDuration: 3600,
        minDuration: 1,
        enableProcessing: true,
        createThumbnails: true
      }
    };

    res.json({
      status: 'success',
      data: {
        settings
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;