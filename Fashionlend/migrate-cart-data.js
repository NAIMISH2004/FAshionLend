const mongoose = require('mongoose');
const Cart = require('./models/Cart');
const User = require('./models/User');
require('dotenv').config();

async function migrateCartData() {
  try {
    console.log('🔄 Starting cart data migration...\n');

    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get all users
    const users = await User.find({});
    console.log(`📊 Found ${users.length} users in the system\n`);

    // Check existing carts
    const existingCarts = await Cart.find({});
    console.log(`🛒 Found ${existingCarts.length} existing carts\n`);

    // Create carts for users who don't have one
    let createdCarts = 0;
    for (const user of users) {
      const existingCart = await Cart.findOne({ user: user._id });
      if (!existingCart) {
        const newCart = new Cart({
          user: user._id,
          items: []
        });
        await newCart.save();
        createdCarts++;
        console.log(`✅ Created cart for user: ${user.email || user.username}`);
      }
    }

    console.log(`\n🎉 Migration completed!`);
    console.log(`📈 Created ${createdCarts} new carts`);
    console.log(`📊 Total carts in system: ${await Cart.countDocuments()}`);

    // Test cart functionality
    console.log('\n🧪 Testing cart functionality...');
    
    if (users.length > 0) {
      const testUser = users[0];
      const testCart = await Cart.findOne({ user: testUser._id });
      
      if (testCart) {
        console.log(`✅ Test cart found for user: ${testUser.email || testUser.username}`);
        console.log(`📦 Cart has ${testCart.items.length} items`);
        
        const totals = testCart.calculateTotals();
        console.log(`💰 Cart total: ₹${totals.totalAmount}`);
        console.log(`📊 Total items: ${totals.totalItems}`);
      }
    }

  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  migrateCartData();
}

module.exports = migrateCartData; 