const mongoose = require('mongoose');
const Cart = require('./models/Cart');
const User = require('./models/User');

// Set environment variables
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'temporary_jwt_secret_for_development_only';

async function testCartSpecific() {
  try {
    console.log('🔍 Testing Cart Route Specific Issues...\n');

    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI;
    console.log('📊 Connecting to MongoDB:', MONGODB_URI);
    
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

    // Test 1: Check if Cart collection exists and is accessible
    console.log('\n1. Testing Cart collection access...');
    try {
      const cartCount = await Cart.countDocuments();
      console.log('   ✅ Cart collection accessible');
      console.log('   Total carts in database:', cartCount);
    } catch (error) {
      console.log('   ❌ Error accessing Cart collection');
      console.log('   Error:', error.message);
      return;
    }

    // Test 2: Test the exact getUserCart function from cart route
    console.log('\n2. Testing getUserCart function...');
    try {
      const getUserCart = async (userId) => {
        if (!userId) {
          throw new Error('User ID is required');
        }
        
        console.log('   Attempting to find/update cart for user:', userId);
        
        // Use findOneAndUpdate with upsert to handle race conditions
        const cart = await Cart.findOneAndUpdate(
          { user: userId },
          { $setOnInsert: { items: [] } },
          { 
            new: true, 
            upsert: true,
            setDefaultsOnInsert: true 
          }
        );
        
        console.log('   Cart operation successful');
        return cart;
      };

      const cart = await getUserCart(user._id);
      console.log('   ✅ getUserCart function working');
      console.log('   Cart ID:', cart._id);
      console.log('   Items count:', cart.items.length);
      console.log('   Cart object keys:', Object.keys(cart.toObject()));
    } catch (error) {
      console.log('   ❌ Error in getUserCart function');
      console.log('   Error:', error.message);
      console.log('   Stack:', error.stack);
      return;
    }

    // Test 3: Test calculateTotals method specifically
    console.log('\n3. Testing calculateTotals method...');
    try {
      const cart = await Cart.findOne({ user: user._id });
      console.log('   Cart items before calculateTotals:', cart.items.length);
      console.log('   Cart items:', JSON.stringify(cart.items, null, 2));
      
      // Check if calculateTotals method exists
      if (typeof cart.calculateTotals !== 'function') {
        console.log('   ❌ calculateTotals method does not exist');
        return;
      }
      
      const totals = cart.calculateTotals();
      console.log('   ✅ calculateTotals working');
      console.log('   Totals:', totals);
    } catch (error) {
      console.log('   ❌ Error in calculateTotals');
      console.log('   Error:', error.message);
      console.log('   Stack:', error.stack);
    }

    // Test 4: Test the complete cart route logic step by step
    console.log('\n4. Testing complete cart route logic...');
    try {
      const userId = user._id;
      
      // Step 1: Get or create cart
      console.log('   Step 1: Getting/creating cart...');
      const cart = await Cart.findOneAndUpdate(
        { user: userId },
        { $setOnInsert: { items: [] } },
        { 
          new: true, 
          upsert: true,
          setDefaultsOnInsert: true 
        }
      );
      console.log('   ✅ Cart retrieved/created');
      
      // Step 2: Calculate totals
      console.log('   Step 2: Calculating totals...');
      const totals = cart.calculateTotals();
      console.log('   ✅ Totals calculated:', totals);
      
      // Step 3: Return response
      console.log('   Step 3: Preparing response...');
      const response = {
        items: cart.items,
        totalItems: totals.totalItems,
        totalAmount: totals.totalAmount
      };
      
      console.log('   ✅ Complete cart route logic working');
      console.log('   Response:', JSON.stringify(response, null, 2));
    } catch (error) {
      console.log('   ❌ Error in complete cart route logic');
      console.log('   Error:', error.message);
      console.log('   Stack:', error.stack);
    }

    console.log('\n✅ Cart specific tests completed');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

testCartSpecific(); 