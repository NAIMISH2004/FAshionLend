const readline = require('readline');
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
  let mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    mongoUri = await ask('Enter your MongoDB Atlas connection string: ');
  }

  try {
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB Atlas!');
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }

  const createAdmin = (await ask('Do you want to create an initial admin user? (y/n): ')).toLowerCase();
  if (createAdmin === 'y' || createAdmin === 'yes') {
    const firstName = await ask('First Name: ');
    const lastName = await ask('Last Name: ');
    const email = await ask('Email: ');
    const phone = await ask('Phone: ');
    const password = await ask('Password: ');

    try {
      const existing = await User.findOne({ $or: [{ email }, { phone }] });
      if (existing) {
        console.log('❌ User with this email or phone already exists.');
      } else {
        const user = new User({
          firstName,
          lastName,
          email,
          phone,
          password,
          isAdmin: true,
          role: 'admin'
        });
        await user.save();
        console.log('✅ Admin user created successfully!');
      }
    } catch (err) {
      console.error('❌ Failed to create admin user:', err.message);
    }
  }

  rl.close();
  mongoose.disconnect();
}

main();
