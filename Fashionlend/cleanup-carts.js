const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Cart = require('./models/Cart');

async function cleanupCarts() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connection.asPromise();
    console.log('Connected to MongoDB');
    
    // Find all carts
    const allCarts = await Cart.find({});
    console.log(`Total carts in database: ${allCarts.length}`);
    
    for (const cart of allCarts) {
      console.log(`Cart ID: ${cart._id}, User: ${cart.user}`);
    }
    
    // Find and delete carts with null or undefined user
    const result = await Cart.deleteMany({
      $or: [
        { user: null },
        { user: { $exists: false } }
      ]
    });
    
    console.log(`Deleted ${result.deletedCount} invalid cart records`);
    
    // Check if there are any carts with null userId in the database directly
    const db = mongoose.connection.db;
    const cartsCollection = db.collection('carts');
    const nullUserCarts = await cartsCollection.find({ userId: null }).toArray();
    console.log(`Found ${nullUserCarts.length} carts with null userId in raw collection`);
    
    if (nullUserCarts.length > 0) {
      console.log('Deleting carts with null userId...');
      await cartsCollection.deleteMany({ userId: null });
      console.log('Deleted carts with null userId');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Disconnected from MongoDB');
  }
}

cleanupCarts(); 