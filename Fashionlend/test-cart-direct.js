const mongoose = require('mongoose');
const Cart = require('./models/Cart');
const User = require('./models/User');

async function testCartDirect() {
  try {
    console.log('🔍 Testing Cart Directly...\n');

    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend';
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Get a test user
    const user = await User.findOne({ email: 'testuser123@example.com' });
    if (!user) {
      console.log('❌ Test user not found');
      return;
    }
    console.log('✅ Found test user:', user._id);

    // Test 1: Try to get or create cart
    console.log('\n1. Testing getUserCart function...');
    try {
      const cart = await Cart.findOneAndUpdate(
        { user: user._id },
        { $setOnInsert: { items: [] } },
        { 
          new: true, 
          upsert: true,
          setDefaultsOnInsert: true 
        }
      );
      console.log('   ✅ Cart created/retrieved successfully');
      console.log('   Cart ID:', cart._id);
      console.log('   Items count:', cart.items.length);
    } catch (error) {
      console.log('   ❌ Error creating/retrieving cart');
      console.log('   Error:', error.message);
      return;
    }

    // Test 2: Test calculateTotals method
    console.log('\n2. Testing calculateTotals method...');
    try {
      const cart = await Cart.findOne({ user: user._id });
      const totals = cart.calculateTotals();
      console.log('   ✅ calculateTotals working');
      console.log('   Totals:', totals);
    } catch (error) {
      console.log('   ❌ Error in calculateTotals');
      console.log('   Error:', error.message);
      console.log('   Stack:', error.stack);
    }

    // Test 3: Test addItem method
    console.log('\n3. Testing addItem method...');
    try {
      const cart = await Cart.findOne({ user: user._id });
      const itemData = {
        productId: '689101f3cf0790c3a543f588', // Use the product ID from check-product.js
        quantity: 1,
        size: 'M',
        color: 'Black',
        rentalDuration: 3,
        rentalPrice: 1000,
        productName: 'Test Product',
        productImage: 'https://via.placeholder.com/400x600?text=Product+Image'
      };
      
      cart.addItem(itemData);
      await cart.save();
      console.log('   ✅ Item added successfully');
      console.log('   Items count:', cart.items.length);
      
      const totals = cart.calculateTotals();
      console.log('   Updated totals:', totals);
    } catch (error) {
      console.log('   ❌ Error adding item');
      console.log('   Error:', error.message);
      console.log('   Stack:', error.stack);
    }

    console.log('\n✅ Direct cart tests completed');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

testCartDirect(); 