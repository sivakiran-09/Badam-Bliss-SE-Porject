const express = require('express');
const router = express.Router();
const {
  getAnalytics,
  getAdminOrders,
  updateOrderStatus,
  getAdminReturns,
  updateReturnRequest
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/analytics', protect, admin, getAnalytics);
router.get('/orders', protect, admin, getAdminOrders);
router.put('/orders/:id', protect, admin, updateOrderStatus);
router.get('/returns', protect, admin, getAdminReturns);
router.put('/returns/:id', protect, admin, updateReturnRequest);

module.exports = router;
