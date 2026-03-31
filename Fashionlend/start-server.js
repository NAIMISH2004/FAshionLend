// Set environment variables for development
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashion-lend';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'temporary_jwt_secret_for_development_only';
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

console.log('🚀 Starting Fashion Lend Server...');
console.log('📊 MongoDB URI:', process.env.MONGODB_URI);
console.log('🔐 JWT Secret:', process.env.JWT_SECRET ? 'Set' : 'Not set');
console.log('🌍 Environment:', process.env.NODE_ENV);
console.log('');

// Start the server
require('./server.js'); 