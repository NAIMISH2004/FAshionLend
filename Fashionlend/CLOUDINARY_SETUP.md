# Cloudinary Setup Guide for Fashion Lend

This guide will help you set up Cloudinary for image uploads in your Fashion Lend application.

## Prerequisites

1. A Cloudinary account (free tier available at [cloudinary.com](https://cloudinary.com))
2. Node.js and npm installed
3. Your Fashion Lend application running

## Step 1: Create a Cloudinary Account

1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up for a free account
3. After signing up, you'll be taken to your dashboard

## Step 2: Get Your Cloudinary Credentials

1. In your Cloudinary dashboard, go to **Settings** → **Access Keys**
2. Copy the following information:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

## Step 3: Configure Environment Variables

1. Create a `.env` file in your project root (if it doesn't exist)
2. Add your Cloudinary credentials:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

**Important:** Replace the placeholder values with your actual Cloudinary credentials.

## Step 4: Install Dependencies

The required dependencies are already included in your `package.json`:

```bash
npm install
```

This will install:
- `cloudinary` - Cloudinary SDK
- `multer` - File upload middleware
- `@cloudinary/react` - React components for Cloudinary
- `@cloudinary/url-gen` - URL generation utilities

## Step 5: Test the Setup

1. Start your server:
   ```bash
   npm run server
   ```

2. In a new terminal, run the upload test:
   ```bash
   node test-upload.js
   ```

3. The test will:
   - Login with admin credentials
   - Upload a test image to Cloudinary
   - Verify the upload was successful
   - Test multiple image uploads
   - Verify authentication protection

## Step 6: Using Image Upload in Your Application

### Frontend (React)

The `AddProduct.js` component now includes:

- **Multiple image selection** with preview
- **Progress indicators** during upload
- **Error handling** for failed uploads
- **Image removal** before upload
- **Automatic Cloudinary upload** when adding products

### Backend (Node.js/Express)

The upload functionality includes:

- **Authentication required** for all uploads
- **File size limits** (5MB per image)
- **File type validation** (images only)
- **Multiple image upload** support
- **Automatic image optimization** (800x800 max, auto quality)
- **Organized folder structure** (`fashion-lend` folder in Cloudinary)

## API Endpoints

### Upload Single Image
```
POST /api/upload/image
Content-Type: multipart/form-data
Authorization: Bearer <token>

Body: image file
```

### Upload Multiple Images
```
POST /api/upload/images
Content-Type: multipart/form-data
Authorization: Bearer <token>

Body: multiple image files
```

### Delete Image
```
DELETE /api/upload/image/:publicId
Authorization: Bearer <token>
```

## Features

### Image Optimization
- **Automatic resizing** to 800x800 pixels maximum
- **Quality optimization** for faster loading
- **Format conversion** to WebP when possible

### Security
- **Authentication required** for all uploads
- **File type validation** (images only)
- **File size limits** (5MB per image)
- **Rate limiting** (10 images per request)

### Organization
- **Folder structure** in Cloudinary (`fashion-lend/`)
- **Unique file names** to prevent conflicts
- **Metadata preservation** (width, height, format)

## Troubleshooting

### Common Issues

1. **"Invalid credentials" error**
   - Check your `.env` file has correct Cloudinary credentials
   - Verify your Cloudinary account is active

2. **"File too large" error**
   - Images must be under 5MB
   - Compress images before uploading

3. **"Invalid file type" error**
   - Only image files are allowed (jpg, png, gif, webp, etc.)
   - Check file extension and MIME type

4. **"Authentication required" error**
   - Make sure you're logged in as admin
   - Check your JWT token is valid

### Testing

Run the test script to verify everything works:

```bash
node test-upload.js
```

### Monitoring

Check your Cloudinary dashboard to:
- Monitor upload usage
- View uploaded images
- Check storage usage
- Monitor bandwidth usage

## Production Considerations

1. **Environment Variables**: Ensure all Cloudinary credentials are properly set in production
2. **Error Handling**: The application includes comprehensive error handling
3. **Rate Limiting**: Consider implementing additional rate limiting for production
4. **Monitoring**: Set up monitoring for upload failures and usage
5. **Backup**: Consider backing up important images

## Support

If you encounter issues:

1. Check the Cloudinary documentation: [docs.cloudinary.com](https://docs.cloudinary.com)
2. Verify your credentials in the Cloudinary dashboard
3. Check the server logs for detailed error messages
4. Run the test script to isolate issues

## Example Usage

```javascript
// Frontend - Uploading images
const formData = new FormData();
images.forEach(image => {
  formData.append('images', image);
});

const response = await axios.post('/api/upload/images', formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
    'Authorization': `Bearer ${token}`
  }
});

// Backend - Using uploaded image URLs
const productData = {
  name: 'Product Name',
  images: response.data.images.map(img => img.imageUrl),
  // ... other product data
};
```

Your Fashion Lend application is now fully configured for Cloudinary image uploads! 🎉 