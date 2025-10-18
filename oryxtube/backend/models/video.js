const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 5000
  },
  videoUrl: {
    type: String,
    required: true
  },
  thumbnailUrl: {
    type: String,
    required: true
  },
  thumbnails: [String],
  duration: {
    type: Number,
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  dislikes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  tags: [String],
  category: {
    type: String,
    default: 'Entertainment'
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'unlisted'],
    default: 'public'
  },
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  qualities: [{
    quality: String,
    path: String,
    size: String,
    bitrate: String
  }],
  hasHLS: {
    type: Boolean,
    default: false
  },
  processingStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  moderationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged'],
    default: 'pending'
  },
  flaggedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  moderationNotes: [{
    moderator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    note: String,
    action: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  removedAt: Date,
  removalReason: String,
  removedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  searchKeywords: [String],
  engagementScore: {
    type: Number,
    default: 0
  },
  ageRestricted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

videoSchema.index({ 
  title: 'text', 
  description: 'text', 
  tags: 'text',
  searchKeywords: 'text'
});

videoSchema.index({ owner: 1, createdAt: -1 });
videoSchema.index({ category: 1, engagementScore: -1 });
videoSchema.index({ createdAt: -1 });
videoSchema.index({ views: -1 });
videoSchema.index({ moderationStatus: 1 });
videoSchema.index({ 'flaggedBy.createdAt': -1 });

videoSchema.methods.updateEngagementScore = function() {
  const likeWeight = 2;
  const viewWeight = 1;
  const commentWeight = 3;
  const recencyWeight = Math.log(Date.now() - this.createdAt) / Math.log(10);
  
  this.engagementScore = 
    (this.likes.length * likeWeight) +
    (this.views * viewWeight) +
    (this.comments.length * commentWeight) * recencyWeight;
};

videoSchema.statics.getVideosNeedingModeration = function() {
  return this.find({
    $or: [
      { moderationStatus: 'pending' },
      { moderationStatus: 'flagged' },
      { 'flaggedBy.0': { $exists: true } }
    ]
  }).populate('owner', 'username channelName');
};

module.exports = mongoose.model('Video', videoSchema);