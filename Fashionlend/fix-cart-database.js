const mongoose = require('mongoose');
const Cart = require('./models/Cart');

// Set environment variables
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'temporary_jwt_secret_for_development_only';

async function fixCartDatabase() {
  try {
    console.log('🔧 Fixing Cart Database Issues...\n');

    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI;
    console.log('📊 Connecting to MongoDB:', MONGODB_URI);
    
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Step 1: Check current cart documents
    console.log('\n1. Checking current cart documents...');
    const allCarts = await Cart.find({});
    console.log('   Total carts in database:', allCarts.length);
    
    const invalidCarts = allCarts.filter(cart => !cart.user);
    console.log('   Carts with null user:', invalidCarts.length);
    
    if (invalidCarts.length > 0) {
      console.log('   Invalid cart IDs:', invalidCarts.map(cart => cart._id));
    }

    // Step 2: Remove invalid cart documents
    if (invalidCarts.length > 0) {
      console.log('\n2. Removing invalid cart documents...');
      const deleteResult = await Cart.deleteMany({ user: null });
      console.log('   ✅ Removed', deleteResult.deletedCount, 'invalid cart documents');
    } else {
      console.log('\n2. No invalid cart documents found');
    }

    // Step 3: Drop and recreate the unique index
    console.log('\n3. Fixing database indexes...');
    try {
      // Drop the existing index
      await Cart.collection.dropIndex('userId_1');
      console.log('   ✅ Dropped existing userId index');
    } catch (error) {
      console.log('   ℹ️  Index userId_1 does not exist or already dropped');
    }

    // Create a new unique index on the 'user' field (not 'userId')
    await Cart.collection.createIndex({ user: 1 }, { unique: true });
    console.log('   ✅ Created new unique index on user field');

    // Step 4: Verify the fix
    console.log('\n4. Verifying the fix...');
    const remainingCarts = await Cart.find({});
    console.log('   Remaining carts:', remainingCarts.length);
    
    const validCarts = remainingCarts.filter(cart => cart.user);
    console.log('   Valid carts with user:', validCarts.length);

    // Step 5: Test creating a new cart
    console.log('\n5. Testing cart creation...');
    try {
      const testCart = new Cart({
        user: new mongoose.Types.ObjectId(), // Create a test user ID
        items: []
      });
      await testCart.save();
      console.log('   ✅ Test cart created successfully');
      
      // Clean up test cart
      await Cart.findByIdAndDelete(testCart._id);
      console.log('   ✅ Test cart cleaned up');
    } catch (error) {
      console.log('   ❌ Error creating test cart:', error.message);
    }

    console.log('\n✅ Cart database fix completed');

  } catch (error) {
    console.error('❌ Fix failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

fixCartDatabase(); 