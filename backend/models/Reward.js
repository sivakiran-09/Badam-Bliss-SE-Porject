const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pointsChanged: { type: Number, required: true }, // positive for earned, negative for redeemed
  type: {
    type: String,
    enum: ['Earned', 'Redeemed', 'Refunded'],
    required: true
  },
  description: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Reward', rewardSchema);
