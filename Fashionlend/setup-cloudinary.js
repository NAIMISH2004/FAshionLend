const fs = require('fs');
const path = require('path');

console.log('🔧 Setting up Cloudinary Configuration...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
let envContent = '';

if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
  console.log('✅ .env file found');
} else {
  console.log('📝 Creating .env file...');
  envContent = `MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/fashion-lend?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret`;
}

// Check if Cloudinary variables are set
const hasCloudinaryConfig = envContent.includes('CLOUDINARY_CLOUD_NAME=') && 
                           envContent.includes('CLOUDINARY_API_KEY=') && 
                           envContent.includes('CLOUDINARY_API_SECRET=');

if (hasCloudinaryConfig) {
  console.log('✅ Cloudinary environment variables are configured');
} else {
  console.log('❌ Cloudinary environment variables are missing or incomplete');
}

console.log('\n📋 To set up Cloudinary:');
console.log('1. Go to https://cloudinary.com/ and create a free account');
console.log('2. After signing up, go to your Dashboard');
console.log('3. Copy your Cloud Name, API Key, and API Secret');
console.log('4. Update the .env file with your Cloudinary credentials:');
console.log('');
console.log('   CLOUDINARY_CLOUD_NAME=your_cloud_name');
console.log('   CLOUDINARY_API_KEY=your_api_key');
console.log('   CLOUDINARY_API_SECRET=your_api_secret');
console.log('');
console.log('5. Restart your server after updating the .env file');
console.log('');
console.log('💡 Note: The .env file is ignored by git for security reasons.');
console.log('   Make sure to keep your API credentials secure and never commit them to version control.'); 