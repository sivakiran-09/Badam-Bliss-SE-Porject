const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, default: '' },
  flavor: { type: String, required: true },
  category: { type: String, required: true },
  stock: { type: Number, default: 0 },
  bottleReturnDeposit: { type: Number, default: 10 }, // Deposit credit refund amount in currency units
  ingredients: [{ type: String }],
  isSugarFree: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
