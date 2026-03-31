# MongoDB Atlas Setup Guide

This guide will help you set up MongoDB Atlas for your Fashion Lend application.

## Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Click "Try Free" or "Sign Up"
3. Fill in your details and create an account
4. Verify your email address

## Step 2: Create a New Cluster

1. **Choose a Plan:**
   - Select "FREE" tier (M0 Sandbox)
   - This gives you 512MB storage and shared RAM
   - Perfect for development and small applications

2. **Choose a Cloud Provider & Region:**
   - Select your preferred cloud provider (AWS, Google Cloud, or Azure)
   - Choose a region close to your users for better performance
   - For India, choose Mumbai (ap-south-1) or Singapore (ap-southeast-1)

3. **Cluster Name:**
   - Name your cluster (e.g., "fashion-lend-cluster")
   - Click "Create"

## Step 3: Set Up Database Access

1. **Create Database User:**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `fashion-lend-admin` (or your preferred username)
   - Password: Create a strong password (save this!)
   - Select "Read and write to any database"
   - Click "Add User"

2. **Network Access:**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
   - For production: Add your specific IP addresses
   - Click "Confirm"

## Step 4: Get Your Connection String

1. **Connect to Cluster:**
   - Go back to "Database" in the left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Select "Node.js" as your driver
   - Copy the connection string

2. **Connection String Format:**
   ```
   mongodb+srv://fashion-lend-admin:<password>@cluster0.xxxxx.mongodb.net/fashion-lend?retryWrites=true&w=majority
   ```

## Step 5: Update Your Environment Variables

1. **Create .env file** (if not already created):
   ```bash
   cp env.example .env
   ```

2. **Update .env file:**
   ```env
   MONGODB_URI=mongodb+srv://fashion-lend-admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/fashion-lend?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
   NODE_ENV=development
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

3. **Replace placeholders:**
   - Replace `YOUR_PASSWORD` with the password you created for the database user
   - Replace `cluster0.xxxxx.mongodb.net` with your actual cluster URL
   - Generate a strong JWT_SECRET (you can use a password generator or run `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`)

## Step 6: Test Your Connection

1. **Start your server:**
   ```bash
   npm run server
   ```

2. **Check the console output:**
   - You should see: "MongoDB Atlas connected successfully"
   - If you see an error, check your connection string and credentials

## Step 7: Create Initial Admin User

1. **Start your application:**
   ```bash
   npm run dev
   ```

2. **Register a new user:**
   - Go to http://localhost:3000/register
   - Create a new account

3. **Make the user an admin:**
   - Go to MongoDB Atlas dashboard
   - Navigate to your database
   - Find the "users" collection
   - Find your user document
   - Add `"isAdmin": true` to the user object
   - Save the document

4. **Access admin dashboard:**
   - Go to http://localhost:3000/admin
   - You should now have access to the admin panel

## Step 8: Add Sample Data (Optional)

You can add sample products to test your application:

1. **Go to MongoDB Atlas dashboard**
2. **Navigate to your database**
3. **Create a "products" collection**
4. **Add sample product documents:**

```json
{
  "name": "Traditional Bridal Lehenga",
  "category": "lehenga",
  "subCategory": "bridal",
  "description": "Beautiful traditional bridal lehenga with intricate embroidery",
  "rentalPrice": 5000,
  "originalPrice": 25000,
  "discount": 20,
  "sizes": ["S", "M", "L", "XL"],
  "colors": ["Red", "Gold"],
  "fabric": "Silk",
  "occasion": ["wedding", "bridal"],
  "state": "Rajasthan",
  "region": "North India",
  "brand": "Traditional Weaves",
  "condition": "excellent",
  "stock": 3,
  "images": [
    "https://via.placeholder.com/400x600?text=Bridal+Lehenga+1",
    "https://via.placeholder.com/400x600?text=Bridal+Lehenga+2"
  ],
  "tags": ["bridal", "traditional", "embroidery"],
  "featured": true,
  "availability": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Troubleshooting

### Common Issues:

1. **Connection Error:**
   - Check your connection string
   - Verify username and password
   - Ensure IP address is whitelisted

2. **Authentication Error:**
   - Verify database user credentials
   - Check if user has proper permissions

3. **Network Error:**
   - Check if your IP is whitelisted
   - Try "Allow Access from Anywhere" for testing

4. **Database Not Found:**
   - MongoDB Atlas creates databases automatically when you first insert data
   - This is normal behavior

### Security Best Practices:

1. **For Production:**
   - Use environment variables for all sensitive data
   - Whitelist only necessary IP addresses
   - Use strong passwords
   - Enable MongoDB Atlas security features

2. **Regular Backups:**
   - MongoDB Atlas provides automatic backups
   - Consider setting up additional backup strategies

3. **Monitoring:**
   - Use MongoDB Atlas monitoring features
   - Set up alerts for unusual activity

## Next Steps

Once your MongoDB Atlas is set up:

1. **Test your application** by creating products and orders
2. **Set up Cloudinary** for image uploads (optional)
3. **Deploy your application** to a hosting platform
4. **Set up production environment variables**

## Support

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [MongoDB Atlas Support](https://www.mongodb.com/support)
- [MongoDB Community Forums](https://www.mongodb.com/community/forums/)

---

**Note:** Keep your connection string and credentials secure. Never commit them to version control! 