// models/Post.js
import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  caption: {
    type: String,
    default: ""
  },
  hashtags: [String],
  location: {
    type: String,
    default: ""
  },
  media: [{
    url: {
      type: String,
      required: true
    },
    publicId: String, // Cloudinary public_id for deletion
    type: {
      type: String,
      enum: ['image', 'video'],
      required: true
    }
  }],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
  ,
  // Per-user aggregated watch statistics for video posts (keeps growth bounded)
  // We store total watch time (ms), number of watch sessions and last watched timestamp.
  watchStats: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    totalWatchMs: { type: Number, default: 0 },
    sessions: { type: Number, default: 0 },
    lastWatchedAt: { type: Date, default: null }
  }]
}, {
  timestamps: true
});

export default mongoose.model('Post', postSchema);