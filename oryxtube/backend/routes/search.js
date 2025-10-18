const express = require('express');
const Video = require('../models/Video');
const User = require('../models/User');
const Playlist = require('../models/Playlist');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const {
      q: searchQuery,
      type = 'video',
      category,
      duration,
      uploadDate,
      sort = 'relevance',
      page = 1,
      limit = 20
    } = req.query;

    const skip = (page - 1) * limit;
    let results = {};
    let total = 0;

    const filters = {};
    
    if (searchQuery) {
      filters.$text = { $search: searchQuery };
    }

    if (category) {
      filters.category = category;
    }

    if (duration) {
      const durationRanges = {
        short: { $lt: 240 },
        medium: { $gte: 240, $lte: 1200 },
        long: { $gt: 1200 }
      };
      filters.duration = durationRanges[duration];
    }

    if (uploadDate) {
      const dateRanges = {
        hour: new Date(Date.now() - 60 * 60 * 1000),
        day: new Date(Date.now() - 24 * 60 * 60 * 1000),
        week: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        month: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        year: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
      };
      filters.createdAt = { $gte: dateRanges[uploadDate] };
    }

    let sortOptions = {};
    switch (sort) {
      case 'uploadDate':
        sortOptions = { createdAt: -1 };
        break;
      case 'viewCount':
        sortOptions = { views: -1 };
        break;
      case 'rating':
        sortOptions = { engagementScore: -1 };
        break;
      default:
        sortOptions = { score: { $meta: 'textScore' } };
    }

    switch (type) {
      case 'video':
        const videoQuery = Video.find(filters)
          .populate('owner', 'username channelName profilePicture subscriberCount')
          .skip(skip)
          .limit(limit);

        if (searchQuery && sort === 'relevance') {
          videoQuery.select({ score: { $meta: 'textScore' } });
          videoQuery.sort({ score: { $meta: 'textScore' } });
        } else {
          videoQuery.sort(sortOptions);
        }

        const videos = await videoQuery;
        total = await Video.countDocuments(filters);

        results = {
          videos,
          type: 'video'
        };
        break;

      case 'channel':
        const channelFilters = {};
        if (searchQuery) {
          channelFilters.$or = [
            { channelName: { $regex: searchQuery, $options: 'i' } },
            { username: { $regex: searchQuery, $options: 'i' } }
          ];
        }

        const channels = await User.find(channelFilters)
          .select('username channelName profilePicture subscriberCount totalVideos totalViews')
          .sort({ subscriberCount: -1 })
          .skip(skip)
          .limit(limit);

        total = await User.countDocuments(channelFilters);

        results = {
          channels,
          type: 'channel'
        };
        break;

      case 'playlist':
        const playlistFilters = { visibility: 'public' };
        if (searchQuery) {
          playlistFilters.$text = { $search: searchQuery };
        }

        const playlists = await Playlist.find(playlistFilters)
          .populate('owner', 'username channelName profilePicture')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit);

        total = await Playlist.countDocuments(playlistFilters);

        results = {
          playlists,
          type: 'playlist'
        };
        break;
    }

    res.json({
      status: 'success',
      data: {
        ...results,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasMore: skip + results.videos?.length < total
        },
        filters: {
          searchQuery,
          type,
          category,
          duration,
          uploadDate,
          sort
        }
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/suggestions', async (req, res) => {
  try {
    const { q: query } = req.query;

    if (!query || query.length < 2) {
      return res.json({
        status: 'success',
        data: { suggestions: [] }
      });
    }

    const videoSuggestions = await Video.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
    .select('title')
    .sort({ score: { $meta: 'textScore' } })
    .limit(5);

    const channelSuggestions = await User.find({
      $or: [
        { channelName: { $regex: query, $options: 'i' } },
        { username: { $regex: query, $options: 'i' } }
      ]
    })
    .select('channelName username')
    .limit(5);

    const suggestions = [
      ...videoSuggestions.map(v => ({ type: 'video', text: v.title })),
      ...channelSuggestions.map(c => ({ type: 'channel', text: c.channelName || c.username }))
    ].slice(0, 8);

    res.json({
      status: 'success',
      data: { suggestions }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/filters', async (req, res) => {
  try {
    const categories = await Video.distinct('category');
    const tags = await Video.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 50 }
    ]);

    res.json({
      status: 'success',
      data: {
        categories,
        popularTags: tags
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;