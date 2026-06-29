const Product = require('../models/Product');
const Inventory = require('../models/Inventory');

/**
 * @desc    Get all active products with optional filters
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res) => {
  try {
    const { category, isSugarFree, search } = req.query;
    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (isSugarFree) {
      query.isSugarFree = isSugarFree === 'true';
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const products = await Product.find(query);
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get single product details
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json({ success: true, product });
    } else {
      res.status(404).json({ success: false, message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Create a product
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = async (req, res) => {
  const { name, description, price, image, flavor, category, stock, ingredients, isSugarFree } = req.body;

  try {
    const product = new Product({
      name,
      description,
      price,
      image: image || 'placeholder.jpg',
      flavor,
      category,
      stock,
      ingredients: ingredients || [],
      isSugarFree: isSugarFree || false
    });

    const createdProduct = await product.save();

    // Create corresponding inventory record
    await Inventory.create({
      productId: createdProduct._id,
      currentStock: stock || 0,
      reorderLevel: 15,
      rawMaterials: [
        { materialName: 'Glass Bottle (Eco)', quantity: stock || 0, unit: 'pcs' },
        { materialName: 'Premium Milk', quantity: (stock || 0) * 0.3, unit: 'litres' },
        { materialName: 'Almonds', quantity: (stock || 0) * 15, unit: 'grams' },
        { materialName: 'Saffron & Flavoring Agents', quantity: (stock || 0) * 0.1, unit: 'grams' }
      ]
    });

    res.status(201).json({ success: true, product: createdProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = async (req, res) => {
  const { name, description, price, image, flavor, category, stock, ingredients, isSugarFree, isActive } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = name !== undefined ? name : product.name;
      product.description = description !== undefined ? description : product.description;
      product.price = price !== undefined ? price : product.price;
      product.image = image !== undefined ? image : product.image;
      product.flavor = flavor !== undefined ? flavor : product.flavor;
      product.category = category !== undefined ? category : product.category;
      product.stock = stock !== undefined ? stock : product.stock;
      product.ingredients = ingredients !== undefined ? ingredients : product.ingredients;
      product.isSugarFree = isSugarFree !== undefined ? isSugarFree : product.isSugarFree;
      product.isActive = isActive !== undefined ? isActive : product.isActive;

      const updatedProduct = await product.save();

      // Sync inventory current stock
      if (stock !== undefined) {
        await Inventory.findOneAndUpdate(
          { productId: product._id },
          { currentStock: stock }
        );
      }

      res.json({ success: true, product: updatedProduct });
    } else {
      res.status(404).json({ success: false, message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.isActive = false; // Soft delete
      await product.save();
      res.json({ success: true, message: 'Product deactivated successfully' });
    } else {
      res.status(404).json({ success: false, message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
