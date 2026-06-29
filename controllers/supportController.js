const SupportMessage = require('../models/SupportMessage');

/**
 * @desc    Get support chat logs
 * @route   GET /api/support
 * @access  Private
 */
const getSupportMessages = async (req, res) => {
  try {
    let query = {};
    
    // If client is customer, load only their chats. If admin, load either specific userId or all
    if (req.user.role === 'customer') {
      query.userId = req.user._id;
    } else {
      if (req.query.userId) {
        query.userId = req.query.userId;
      }
    }

    const messages = await SupportMessage.find(query).sort({ createdAt: 1 });
    res.json({ success: true, count: messages.length, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Post a support chat message
 * @route   POST /api/support
 * @access  Private
 */
const sendSupportMessage = async (req, res) => {
  const { message, targetUserId } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, message: 'Message content cannot be blank' });
  }

  try {
    const userId = req.user.role === 'admin' ? targetUserId : req.user._id;
    
    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID target required' });
    }

    const newMessage = await SupportMessage.create({
      userId,
      sender: req.user.role,
      message
    });

    // If sent by customer, generate an automated response to simulate live agent answers
    if (req.user.role === 'customer') {
      setTimeout(async () => {
        let reply = "Thank you for reaching out to Badam Bliss Support! An agent will be with you shortly. If you're asking about bottle returns, you can submit a return request from the 'Bottle Return Request' page on your dashboard to claim your points automatically.";
        if (message.toLowerCase().includes('bottle') || message.toLowerCase().includes('return')) {
          reply = "For glass bottle returns, you earn 20 reward points per bottle. Once approved, the points will be added to your account, which you can redeem at checkout (10 points = 1 Unit Currency credit).";
        } else if (message.toLowerCase().includes('delivery') || message.toLowerCase().includes('order')) {
          reply = "You can track the status of your badam milk order in real-time under 'Order History' -> 'Track Order' in your dashboard.";
        }
        await SupportMessage.create({
          userId,
          sender: 'admin',
          message: reply
        });
      }, 1000);
    }

    res.status(201).json({ success: true, message: newMessage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getSupportMessages,
  sendSupportMessage
};
