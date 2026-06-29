const express = require('express');
const router = express.Router();
const { submitReturnRequest, getUserReturns } = require('../controllers/returnController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, submitReturnRequest)
  .get(protect, getUserReturns);

module.exports = router;
