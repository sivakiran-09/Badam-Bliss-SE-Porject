const express = require('express');
const router = express.Router();
const { getUserRewards, redeemPoints } = require('../controllers/rewardController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getUserRewards);

router.route('/redeem')
  .post(protect, redeemPoints);

module.exports = router;
