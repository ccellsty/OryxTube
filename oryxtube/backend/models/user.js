const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profilePicture: {
    type: String,
    default: '/default-avatar.png'
  },
  channelName: {
    type: String,
    default: function() {
      return this.username;
    }
  },
  channelDescription: {
    type: String,
    maxlength: 1000
  },
  role: {
    type: String,
    enum: ['user', 'moderator', 'admin'],
    default: 'user'
  },
  permissions: [{
    type: String,
    enum: [
      'manage_users',
      'manage_videos',
      'manage_comments',
      'view_analytics',
      'system_settings'
    ]
  }],
  isBanned: {
    type: Boolean,
    default: false
  },
  banReason: String,
  bannedUntil: Date,
  subscribers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    subscribedAt: {
      type: Date,
      default: Date.now
    }
  }],
  subscribedChannels: [{
    channel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    subscribedAt: {
      type: Date,
      default: Date.now
    }
  }],
  subscriberCount: {
    type: Number,
    default: 0
  },
  likedVideos: [{
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  dislikedVideos: [{
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video'
    },
    dislikedAt: {
      type: Date,
      default: Date.now
    }
  }],
  watchHistory: [{
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video'
    },
    watchedAt: {
      type: Date,
      default: Date.now
    },
    progress: Number
  }],
  watchLater: [{
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalViews: {
    type: Number,
    default: 0
  },
  totalVideos: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  moderationActions: [{
    action: String,
    targetType: String,
    targetId: mongoose.Schema.Types.ObjectId,
    reason: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  notifications: {
    newSubscriber: { type: Boolean, default: true },
    newVideo: { type: Boolean, default: true },
    channelUpdates: { type: Boolean, default: true },
    moderationAlerts: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.correctPassword = async function(candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.updateSubscriberCount = function() {
  this.subscriberCount = this.subscribers.length;
};

userSchema.methods.hasPermission = function(permission) {
  if (this.role === 'admin') return true;
  if (this.role === 'moderator' && this.permissions.includes(permission)) return true;
  return false;
};

userSchema.methods.isActive = function() {
  if (this.isBanned) {
    if (this.bannedUntil && this.bannedUntil > new Date()) {
      return false;
    }
    this.isBanned = false;
    this.bannedUntil = null;
    this.banReason = null;
  }
  return !this.isBanned;
};

module.exports = mongoose.model('User', userSchema);