const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const User = require('../models/User');
const Reward = require('../models/Reward');

/**
 * @desc    Create a new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res) => {
  const {
    items,
    shippingAddress,
    paymentMethod,
    pointsRedeemed,
    bottleDepositCredit
  } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'No items in order' });
  }

  try {
    let subtotal = 0;
    let totalBottles = 0;

    // Validate products exist and are in stock, compute subtotal
    for (const item of items) {
      const dbProduct = await Product.findById(item.productId);
      if (!dbProduct) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.name}` });
      }
      if (dbProduct.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${dbProduct.name}` });
      }
      subtotal += dbProduct.price * item.quantity;
      totalBottles += item.quantity;
    }

    // Apply points discount (e.g. 10 points = 1 Unit Currency credit)
    let discount = 0;
    const user = await User.findById(req.user._id);

    if (pointsRedeemed && pointsRedeemed > 0) {
      if (user.rewardPoints < pointsRedeemed) {
        return res.status(400).json({ success: false, message: 'Insufficient reward points' });
      }
      // Point translation rate: 10 points = $1 discount
      discount = pointsRedeemed / 10;
    }

    // Bottle deposit credit deduction (e.g. from previous verified glass bottle returns)
    let finalCredit = bottleDepositCredit || 0;
    
    // Total calculation
    let total = subtotal - discount - finalCredit;
    if (total < 0) total = 0;

    // Deduct stock levels
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      });
    }

    // Create the order
    const order = await Order.create({
      userId: req.user._id,
      items,
      subtotal,
      discount,
      pointsRedeemed: pointsRedeemed || 0,
      bottleDepositCredit: finalCredit,
      total,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Unpaid' : 'Paid',
      bottlesOrdered: totalBottles
    });

    // Deduct points from user account if redeemed
    if (pointsRedeemed && pointsRedeemed > 0) {
      user.rewardPoints -= pointsRedeemed;
      await user.save();

      // Log transaction
      await Reward.create({
        userId: user._id,
        pointsChanged: -pointsRedeemed,
        type: 'Redeemed',
        description: `Redeemed points for Order ID: ${order._id}`
      });
    }

    // Earn base points from purchase (e.g., 5 points per product ordered)
    const pointsEarned = totalBottles * 5;
    user.rewardPoints += pointsEarned;
    await user.save();

    await Reward.create({
      userId: user._id,
      pointsChanged: pointsEarned,
      type: 'Earned',
      description: `Earned points for Order ID: ${order._id}`
    });

    // Clear active cart
    await Cart.findOneAndUpdate({ userId: req.user._id }, { items: [] });

    res.status(201).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get user's past orders
 * @route   GET /api/orders
 * @access  Private
 */
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get single order details (Tracking)
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify order owner or admin status
    if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied: Unauthorized view' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById
};
