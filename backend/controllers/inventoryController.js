const Inventory = require('../models/Inventory');
const Product = require('../models/Product');

/**
 * @desc    Get all inventory data (with product info)
 * @route   GET /api/inventory
 * @access  Private/Admin
 */
const getInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find({}).populate('productId');
    res.json({ success: true, count: inventory.length, inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Refill/Update stock level & ingredients
 * @route   PUT /api/inventory/:id
 * @access  Private/Admin
 */
const updateInventoryStock = async (req, res) => {
  const { currentStock, reorderLevel, rawMaterials } = req.body;

  try {
    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    if (currentStock !== undefined) {
      item.currentStock = currentStock;
      // Sync the product collection's stock
      await Product.findByIdAndUpdate(item.productId, { stock: currentStock });
    }

    if (reorderLevel !== undefined) {
      item.reorderLevel = reorderLevel;
    }

    if (rawMaterials !== undefined) {
      item.rawMaterials = rawMaterials;
    }

    item.lastReplenished = Date.now();
    await item.save();

    const updatedItem = await Inventory.findById(req.params.id).populate('productId');
    res.json({ success: true, inventory: updatedItem });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getInventory,
  updateInventoryStock
};
