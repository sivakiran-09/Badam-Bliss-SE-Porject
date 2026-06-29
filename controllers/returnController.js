const Return = require('../models/Return');
const Order = require('../models/Order');

/**
 * @desc    Submit bottle return request
 * @route   POST /api/returns
 * @access  Private
 */
const submitReturnRequest = async (req, res) => {
  const { orderId, bottlesReturned } = req.body;

  if (!orderId || !bottlesReturned || bottlesReturned <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid order id or bottle return quantity' });
  }

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order reference not found' });
    }

    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied: Order is owned by another account' });
    }

    // Verify returning bottle limit based on total ordered
    const previousReturns = await Return.find({ orderId, status: { $ne: 'Rejected' } });
    const alreadyReturned = previousReturns.reduce((sum, r) => sum + r.bottlesReturned, 0);

    if (alreadyReturned + Number(bottlesReturned) > order.bottlesOrdered) {
      return res.status(400).json({
        success: false,
        message: `Exceeded returned limit. Total bottles ordered: ${order.bottlesOrdered}. Previously returned: ${alreadyReturned}.`
      });
    }

    const returnRequest = await Return.create({
      userId: req.user._id,
      orderId,
      bottlesReturned: Number(bottlesReturned),
      creditPointsEarned: Number(bottlesReturned) * 20, // 20 reward points per bottle returned
      status: 'Pending'
    });

    res.status(201).json({ success: true, returnRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get user's return requests
 * @route   GET /api/returns
 * @access  Private
 */
const getUserReturns = async (req, res) => {
  try {
    const returns = await Return.find({ userId: req.user._id })
      .populate('orderId')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: returns.length, returns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  submitReturnRequest,
  getUserReturns
};
