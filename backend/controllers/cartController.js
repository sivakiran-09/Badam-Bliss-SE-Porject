const Cart = require('../models/Cart');

/**
 * @desc    Get current user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }

    res.json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Sync or update user's cart
 * @route   POST /api/cart
 * @access  Private
 */
const updateCart = async (req, res) => {
  const { items } = req.body; // array of { productId, quantity }

  try {
    let cart = await Cart.findOne({ userId: req.user._id });

    if (!cart) {
      cart = new Cart({ userId: req.user._id, items });
    } else {
      cart.items = items;
      cart.updatedAt = Date.now();
    }

    await cart.save();
    const updatedCart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');

    res.json({ success: true, cart: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCart,
  updateCart
};
