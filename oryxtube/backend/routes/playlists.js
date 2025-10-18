const express = require('express');
const Playlist = require('../models/Playlist');
const Video = require('../models/Video');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { title, description, visibility } = req.body;

    const playlist = await Playlist.create({
      title,
      description,
      owner: req.user.id,
      visibility: visibility || 'public'
    });

    await playlist.populate('owner', 'username channelName profilePicture');

    res.status(201).json({
      status: 'success',
      data: {
        playlist
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/my-playlists', auth, async (req, res) => {
  try {
    const playlists = await Playlist.find({ owner: req.user.id })
      .populate('owner', 'username channelName profilePicture')
      .sort({ createdAt: -1 });

    res.json({
      status: 'success',
      data: {
        playlists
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
    const playlist = await Playlist.findById(req.params.id)
      .populate('owner', 'username channelName profilePicture subscriberCount')
      .populate('videos.video');

    if (!playlist) {
      return res.status(404).json({
        error: 'Playlist not found'
      });
    }

    if (playlist.visibility === 'private' && 
        (!req.user || playlist.owner._id.toString() !== req.user.id)) {
      return res.status(403).json({
        error: 'This playlist is private'
      });
    }

    res.json({
      status: 'success',
      data: {
        playlist
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.post('/:id/videos', auth, async (req, res) => {
  try {
    const { videoId } = req.body;
    const playlistId = req.params.id;

    const playlist = await Playlist.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({
        error: 'Playlist not found'
      });
    }

    if (playlist.owner.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'You can only add videos to your own playlists'
      });
    }

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        error: 'Video not found'
      });
    }

    const videoExists = playlist.videos.some(v => 
      v.video.toString() === videoId
    );

    if (videoExists) {
      return res.status(400).json({
        error: 'Video already in playlist'
      });
    }

    const position = playlist.videos.length;
    playlist.videos.push({
      video: videoId,
      addedAt: new Date(),
      position
    });

    playlist.updateStats();
    await playlist.save();

    await playlist.populate('videos.video');

    res.json({
      status: 'success',
      data: {
        playlist
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.delete('/:id/videos/:videoId', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);
    
    if (!playlist) {
      return res.status(404).json({
        error: 'Playlist not found'
      });
    }

    if (playlist.owner.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'You can only modify your own playlists'
      });
    }

    playlist.videos = playlist.videos.filter(v => 
      v.video.toString() !== req.params.videoId
    );

    playlist.updateStats();
    await playlist.save();

    res.json({
      status: 'success',
      data: {
        playlist
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

router.get('/video/:videoId', auth, async (req, res) => {
  try {
    const playlists = await Playlist.find({
      owner: req.user.id,
      'videos.video': req.params.videoId
    });

    res.json({
      status: 'success',
      data: {
        playlists
      }
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;