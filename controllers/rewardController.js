const Reward = require('../models/Reward');
const User = require('../models/User');

/**
 * @desc    Get reward points history & ledger for user
 * @route   GET /api/rewards
 * @access  Private
 */
const getUserRewards = async (req, res) => {
  try {
    const rewards = await Reward.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const user = await User.findById(req.user._id).select('rewardPoints');

    res.json({
      success: true,
      rewardPoints: user.rewardPoints,
      ledger: rewards
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Redeem points for store credits/vouchers
 * @route   POST /api/rewards/redeem
 * @access  Private
 */
const redeemPoints = async (req, res) => {
  const { points } = req.body;

  if (!points || points <= 0) {
    return res.status(400).json({ success: false, message: 'Specify points to redeem' });
  }

  try {
    const user = await User.findById(req.user._id);

    if (user.rewardPoints < points) {
      return res.status(400).json({ success: false, message: 'Insufficient points' });
    }

    user.rewardPoints -= points;
    await user.save();

    const voucherValue = points / 10; // 10 points = 1 credit unit

    const reward = await Reward.create({
      userId: req.user._id,
      pointsChanged: -points,
      type: 'Redeemed',
      description: `Redeemed ${points} points for credit coupon worth ${voucherValue}`
    });

    res.json({
      success: true,
      message: `Successfully redeemed ${points} points!`,
      voucherValue,
      rewardPoints: user.rewardPoints,
      reward
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserRewards,
  redeemPoints
};
