const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Cart = require('./models/Cart');
const User = require('./models/User');

async function debugCart() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connection.asPromise();
    console.log('Connected to MongoDB');
    
    // Check all carts
    const allCarts = await Cart.find({});
    console.log(`Total carts in database: ${allCarts.length}`);
    
    for (const cart of allCarts) {
      console.log(`Cart ID: ${cart._id}`);
      console.log(`Cart User: ${cart.user}`);
      console.log(`Cart Items: ${cart.items.length}`);
      
      // Check if the user exists
      const user = await User.findById(cart.user);
      if (user) {
        console.log(`User exists: ${user.username} (${user.email})`);
      } else {
        console.log(`User does not exist for cart: ${cart.user}`);
      }
      console.log('---');
    }
    
    // Check all users
    const allUsers = await User.find({});
    console.log(`Total users in database: ${allUsers.length}`);
    
    for (const user of allUsers) {
      console.log(`User ID: ${user._id}`);
      console.log(`Username: ${user.username}`);
      console.log(`Email: ${user.email}`);
      console.log('---');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Disconnected from MongoDB');
  }
}

debugCart(); 