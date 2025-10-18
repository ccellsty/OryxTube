const express = require('express');
const User = require('../models/User');
const Video = require('../models/Video');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/:channelId/subscribe', auth, async (req, res) => {
  try {
    const channelId = req.params.channelId;
    const userId = req.user.id;

    if (channelId === userId) {
      return res.status(400).json({
        error: 'You cannot subscribe to your own channel'
      });
    }

    const channel = await User.findById(channelId);
    if (!channel) {
      return res.status(404).json({
        error: 'Channel not found'
      });
    }

    const isSubscribed = channel.subscribers.some(sub => 
      sub.user.toString() === userId
    );

    if (isSubscribed) {
      await User.findByIdAndUpdate(channelId, {
        $pull: { subscribers: { user: userId } }
      });
      await User.findByIdAndUpdate(userId, {
        $pull: { subscribedChannels: { channel: channelId } }
      });
    } else {
      await User.findByIdAndUpdate(channelId, {
        $push: { 
          subscribers: { 
            user: userId,
            subscribedAt: new Date()
          } 
        }
      });
      await User.findByIdAndUpdate(userId, {
        $push: { 
          subscribedChannels: { 
            channel: channelId,
            subscribedAt: new Date()
          } 
        }
      });
    }

    await User.findByIdAndUpdate(channelId, [
      { $set: { subscriberCount: { $size: "$subscribers" } } }
    ]);

    const updatedChannel = await User.findById(channelId);

    res.json({
      status: 'success',
      data: {
        subscribed: !isSubscribed,
        subscriberCount: updatedChannel.subscriberCount
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/:channelId/status', auth, async (req, res) => {
  try {
    const channelId = req.params.channelId;
    const userId = req.user.id;

    const channel = await User.findById(channelId);
    const isSubscribed = channel.subscribers.some(sub => 
      sub.user.toString() === userId
    );

    res.json({
      status: 'success',
      data: {
        subscribed: isSubscribed,
        subscriberCount: channel.subscriberCount
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/feed', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user.id).populate('subscribedChannels.channel');
    const subscribedChannelIds = user.subscribedChannels.map(sub => sub.channel._id);

    const videos = await Video.find({
      owner: { $in: subscribedChannelIds },
      visibility: 'public'
    })
    .populate('owner', 'username channelName profilePicture subscriberCount')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const total = await Video.countDocuments({
      owner: { $in: subscribedChannelIds },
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

router.get('/my-subscriptions', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('subscribedChannels.channel', 'username channelName profilePicture subscriberCount totalVideos');

    res.json({
      status: 'success',
      data: {
        subscriptions: user.subscribedChannels
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;