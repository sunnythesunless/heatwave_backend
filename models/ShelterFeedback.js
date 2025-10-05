const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  shelter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shelter',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  feedbackType: {
    type: String,
    enum: ['Crowded', 'Not_Crowded', 'Closed', 'Open', 'Low_Resources', 'Well_Stocked', 'Clean', 'Needs_Cleaning'],
    required: true
  },
  comment: { type: String, maxlength: 500 },
  rating: { type: Number, min: 1, max: 5 },
  isVerified: { type: Boolean, default: false },
  reportedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) } // 24 hours
}, { timestamps: true });

// Auto-delete expired feedback
feedbackSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
feedbackSchema.index({ shelter: 1, reportedAt: -1 });

module.exports = mongoose.model('ShelterFeedback', feedbackSchema);
