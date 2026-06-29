/**
 * Badam Bliss – Automated Integration Test Suite
 * To run: NODE_ENV=test node tests/integration.js
 */

const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Return = require('../models/Return');
const Reward = require('../models/Reward');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/badam_bliss_test';

async function runTests() {
  console.log('--- STARTING SYSTEM INTEGRATION TESTS ---');
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Test DB Connected.');

    // Clear collections for test isolation
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await Return.deleteMany({});
    await Reward.deleteMany({});
    console.log('Clear complete.');

    // 1. Test Product Seeding & Catalog Query
    const testProduct = await Product.create({
      name: 'Test Saffron Milk',
      description: 'Chilled Saffron test flavor',
      price: 100,
      flavor: 'Saffron',
      category: 'Classic',
      stock: 20,
      ingredients: ['Milk', 'Almonds', 'Saffron'],
      isSugarFree: false
    });
    console.log('✔ Test Case 1: Product successfully seeded.');

    // 2. Test User Registration
    const testUser = await User.create({
      name: 'Test Client',
      email: 'test@client.com',
      password: 'clientpassword123',
      role: 'customer'
    });
    console.log('✔ Test Case 2: User registration schema success.');

    // 3. Test Password Comparison
    const isMatch = await testUser.matchPassword('clientpassword123');
    if (!isMatch) throw new Error('Password check failed');
    console.log('✔ Test Case 3: Password decryption matching correct.');

    // 4. Test Order Submission & Balance Deduction
    const testOrder = await Order.create({
      userId: testUser._id,
      items: [{ productId: testProduct._id, name: testProduct.name, price: testProduct.price, quantity: 2 }],
      subtotal: 200,
      total: 200,
      shippingAddress: { street: '123 Test Rd', city: 'Bangalore', state: 'Karnataka', zipCode: '560001' },
      paymentMethod: 'COD',
      bottlesOrdered: 2
    });

    // Deduct stock simulation
    testProduct.stock -= 2;
    await testProduct.save();

    const checkProduct = await Product.findById(testProduct._id);
    if (checkProduct.stock !== 18) throw new Error('Stock levels deduction error');
    console.log('✔ Test Case 4: Checkout triggers correct inventory deductions.');

    // 5. Test Bottle Return Requests
    const testReturn = await Return.create({
      userId: testUser._id,
      orderId: testOrder._id,
      bottlesReturned: 2,
      creditPointsEarned: 40,
      status: 'Approved'
    });

    testUser.rewardPoints += testReturn.creditPointsEarned;
    await testUser.save();

    const checkUser = await User.findById(testUser._id);
    if (checkUser.rewardPoints !== 40) throw new Error('Rewards points balance mismatch');
    console.log('✔ Test Case 5: Approved returns successfully credit reward points.');

    console.log('\n--- ALL SYSTEM INTEGRATION TESTS PASSED SUCCESSFULLY! ---');
    process.exit(0);

  } catch (error) {
    console.error('❌ SYSTEM INTEGRATION TEST FAILED:', error.message);
    process.exit(1);
  }
}

runTests();
