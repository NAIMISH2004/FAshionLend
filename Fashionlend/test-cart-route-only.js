const mongoose = require('mongoose');
const Cart = require('./models/Cart');
const User = require('./models/User');

// Set environment variables
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'temporary_jwt_secret_for_development_only';

async function testCartRouteOnly() {
  try {
    console.log('🔍 Testing Cart Route Logic...\n');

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

    // Test the exact getUserCart function from the route
    console.log('\n1. Testing getUserCart function (from cart route)...');
    try {
      const getUserCart = async (userId) => {
        if (!userId) {
          throw new Error('User ID is required');
        }
        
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
        
        return cart;
      };

      const cart = await getUserCart(user._id);
      console.log('   ✅ getUserCart function working');
      console.log('   Cart ID:', cart._id);
      console.log('   Items count:', cart.items.length);
      console.log('   Cart object:', JSON.stringify(cart, null, 2));
    } catch (error) {
      console.log('   ❌ Error in getUserCart function');
      console.log('   Error:', error.message);
      console.log('   Stack:', error.stack);
      return;
    }

    // Test calculateTotals method
    console.log('\n2. Testing calculateTotals method...');
    try {
      const cart = await Cart.findOne({ user: user._id });
      console.log('   Cart items before calculateTotals:', cart.items.length);
      
      const totals = cart.calculateTotals();
      console.log('   ✅ calculateTotals working');
      console.log('   Totals:', totals);
    } catch (error) {
      console.log('   ❌ Error in calculateTotals');
      console.log('   Error:', error.message);
      console.log('   Stack:', error.stack);
    }

    // Test the complete cart route logic
    console.log('\n3. Testing complete cart route logic...');
    try {
      const userId = user._id;
      
      // Step 1: Get or create cart
      const cart = await Cart.findOneAndUpdate(
        { user: userId },
        { $setOnInsert: { items: [] } },
        { 
          new: true, 
          upsert: true,
          setDefaultsOnInsert: true 
        }
      );
      
      // Step 2: Calculate totals
      const totals = cart.calculateTotals();
      
      // Step 3: Return response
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

    console.log('\n✅ Cart route tests completed');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

testCartRouteOnly(); 