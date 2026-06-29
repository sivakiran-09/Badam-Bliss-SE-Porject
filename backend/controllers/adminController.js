const Order = require('../models/Order');
const Return = require('../models/Return');
const User = require('../models/User');
const Product = require('../models/Product');
const Reward = require('../models/Reward');

/**
 * @desc    Get dashboard metrics & analytics reports
 * @route   GET /api/admin/analytics
 * @access  Private/Admin
 */
const getAnalytics = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments({});
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const activeProducts = await Product.countDocuments({ isActive: true });
    
    // Total Revenue calculation
    const orders = await Order.find({ paymentStatus: 'Paid' });
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

    // Sales by Category calculation
    const categoryStats = {};
    for (const order of orders) {
      for (const item of order.items) {
        const product = await Product.findById(item.productId);
        if (product) {
          const category = product.category || 'Uncategorized';
          categoryStats[category] = (categoryStats[category] || 0) + (item.price * item.quantity);
        }
      }
    }

    // Pending actions count
    const pendingOrders = await Order.countDocuments({ status: { $in: ['Pending', 'Processing'] } });
    const pendingReturns = await Return.countDocuments({ status: 'Pending' });

    res.json({
      success: true,
      metrics: {
        totalRevenue,
        totalOrders,
        totalUsers,
        activeProducts,
        pendingOrders,
        pendingReturns
      },
      categoryStats
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all orders (admin overview)
 * @route   GET /api/admin/orders
 * @access  Private/Admin
 */
const getAdminOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('userId', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update order status
 * @route   PUT /api/admin/orders/:id
 * @access  Private/Admin
 */
const updateOrderStatus = async (req, res) => {
  const { status, trackingStatus } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status || order.status;
    order.trackingStatus = trackingStatus || order.trackingStatus;
    
    if (status === 'Delivered') {
      order.paymentStatus = 'Paid';
    }

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all bottle return requests
 * @route   GET /api/admin/returns
 * @access  Private/Admin
 */
const getAdminReturns = async (req, res) => {
  try {
    const returns = await Return.find({})
      .populate('userId', 'name email')
      .populate('orderId')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: returns.length, returns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Approve/Reject bottle return request
 * @route   PUT /api/admin/returns/:id
 * @access  Private/Admin
 */
const updateReturnRequest = async (req, res) => {
  const { status } = req.body; // 'Approved' or 'Rejected'

  if (!status || !['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  try {
    const returnRequest = await Return.findById(req.params.id);

    if (!returnRequest) {
      return res.status(404).json({ success: false, message: 'Return request not found' });
    }

    if (returnRequest.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Return request already processed' });
    }

    returnRequest.status = status;
    await returnRequest.save();

    if (status === 'Approved') {
      const user = await User.findById(returnRequest.userId);
      if (user) {
        // Credit the points to user
        user.rewardPoints += returnRequest.creditPointsEarned;
        await user.save();

        // Log transaction
        await Reward.create({
          userId: user._id,
          pointsChanged: returnRequest.creditPointsEarned,
          type: 'Earned',
          description: `Approved return request for ${returnRequest.bottlesReturned} glass bottles`
        });
      }
    }

    res.json({ success: true, returnRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAnalytics,
  getAdminOrders,
  updateOrderStatus,
  getAdminReturns,
  updateReturnRequest
};
