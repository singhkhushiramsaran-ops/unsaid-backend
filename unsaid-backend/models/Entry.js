const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: String,
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['prompt', 'free'],
    default: 'free'
  },
  promptId: Number,
  chapterId: Number,
  date: String,
  day: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Entry', entrySchema);