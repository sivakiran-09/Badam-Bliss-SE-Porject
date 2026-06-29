const express = require('express');
const router = express.Router();
const { getSupportMessages, sendSupportMessage } = require('../controllers/supportController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getSupportMessages)
  .post(protect, sendSupportMessage);

module.exports = router;
