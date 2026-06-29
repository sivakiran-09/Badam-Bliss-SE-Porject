const express = require('express');
const router = express.Router();
const { getInventory, updateInventoryStock } = require('../controllers/inventoryController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, admin, getInventory);

router.route('/:id')
  .put(protect, admin, updateInventoryStock);

module.exports = router;
