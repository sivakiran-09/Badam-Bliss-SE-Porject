const mongoose = require('mongoose');

const rawMaterialSchema = new mongoose.Schema({
  materialName: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, required: true } // e.g. 'kg', 'grams', 'litres'
});

const inventorySchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  currentStock: { type: Number, required: true, default: 0 },
  reorderLevel: { type: Number, default: 15 },
  rawMaterials: [rawMaterialSchema],
  lastReplenished: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Inventory', inventorySchema);
