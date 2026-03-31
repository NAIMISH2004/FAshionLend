# Cart Server Error Fix Guide

## Problem
You're encountering a server error (500) when trying to add products to the cart. The error occurs because the application cannot connect to MongoDB.

## Root Cause
The application is trying to connect to a local MongoDB instance (`mongodb://localhost:27017/fashion-lend`) that is not running or not installed.

## Solutions

### Solution 1: Use MongoDB Atlas (Recommended)

1. **Sign up for MongoDB Atlas** (free tier available at https://www.mongodb.com/atlas)
2. **Create a new cluster**
3. **Get your connection string** from the cluster
4. **Create a .env file** in your project root:

```env
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/fashion-lend?retryWrites=true&w=majority
JWT_SECRET=your_secure_jwt_secret_here_change_this_in_production
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Solution 2: Install Local MongoDB

1. **Download MongoDB Community Server** from https://www.mongodb.com/try/download/community
2. **Install MongoDB** following the installation guide
3. **Start MongoDB service**
4. **Create a .env file** with:

```env
MONGODB_URI=mongodb://localhost:27017/fashion-lend
JWT_SECRET=your_secure_jwt_secret_here
NODE_ENV=development
```

### Solution 3: Quick Test Fix

For immediate testing, you can use the provided startup script:

```bash
node start-server.js
```

This script sets temporary environment variables and starts the server.

## Testing the Fix

After implementing one of the solutions above:

1. **Start the server:**
   ```bash
   npm run server
   ```

2. **Test the cart functionality:**
   ```bash
   node test-cart.js
   ```

3. **Check the frontend:**
   - Start the React app: `npm run client`
   - Try adding products to cart from the /products page

## Expected Results

After fixing the MongoDB connection:

- ✅ Cart route should return 200 status
- ✅ Products can be added to cart
- ✅ Cart totals are calculated correctly
- ✅ No more 500 server errors

## Troubleshooting

### If you still get connection errors:

1. **Check MongoDB status:**
   ```bash
   # For local MongoDB
   mongod --version
   
   # For MongoDB Atlas
   # Check your connection string in the Atlas dashboard
   ```

2. **Verify environment variables:**
   ```bash
   node -e "console.log('MONGODB_URI:', process.env.MONGODB_URI)"
   ```

3. **Test database connection:**
   ```bash
   node test-cart-direct.js
   ```

### Common Issues:

- **Network connectivity** - Check if you can reach MongoDB Atlas
- **Firewall settings** - Ensure port 27017 is open for local MongoDB
- **Authentication** - Verify username/password in connection string
- **IP whitelist** - Add your IP to MongoDB Atlas whitelist

## Next Steps

1. Choose and implement one of the solutions above
2. Test the cart functionality
3. Set up proper environment variables for production
4. Consider using MongoDB Atlas for production deployment

## Support

If you continue to have issues:
1. Check the server console for detailed error messages
2. Verify your MongoDB connection string
3. Ensure all required environment variables are set 