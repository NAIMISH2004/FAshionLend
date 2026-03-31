const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE = 'http://localhost:5000/api';

async function testUpload() {
  try {
    console.log('Testing Cloudinary upload functionality...\n');

    // First, we need to login to get a token
    console.log('1. Testing login to get authentication token');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@fashionlend.com', // Replace with your admin email
      password: 'admin123' // Replace with your admin password
    });

    const token = loginResponse.data.token;
    console.log('   ✅ Login successful, token obtained');
    console.log('');

    // Test 2: Upload a single image
    console.log('2. Testing single image upload');
    try {
      // Create a simple test image (1x1 pixel PNG)
      const testImagePath = path.join(__dirname, 'test-image.png');
      
      // If test image doesn't exist, create a simple one
      if (!fs.existsSync(testImagePath)) {
        // Create a minimal PNG file (1x1 transparent pixel)
        const pngData = Buffer.from([
          0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
          0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
          0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00,
          0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
          0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
          0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
        ]);
        fs.writeFileSync(testImagePath, pngData);
      }

      const formData = new FormData();
      formData.append('image', fs.createReadStream(testImagePath));

      const uploadResponse = await axios.post(`${API_BASE}/upload/image`, formData, {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${token}`
        }
      });

      if (uploadResponse.data.success) {
        console.log('   ✅ Single image upload successful');
        console.log('   Image URL:', uploadResponse.data.imageUrl);
        console.log('   Public ID:', uploadResponse.data.publicId);
      } else {
        console.log('   ❌ Single image upload failed');
      }
    } catch (error) {
      console.log('   ❌ Single image upload error:', error.response?.data?.message || error.message);
    }
    console.log('');

    // Test 3: Upload multiple images
    console.log('3. Testing multiple images upload');
    try {
      const formData = new FormData();
      
      // Add the same test image multiple times
      const testImagePath = path.join(__dirname, 'test-image.png');
      formData.append('images', fs.createReadStream(testImagePath));
      formData.append('images', fs.createReadStream(testImagePath));

      const uploadResponse = await axios.post(`${API_BASE}/upload/images`, formData, {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${token}`
        }
      });

      if (uploadResponse.data.success) {
        console.log('   ✅ Multiple images upload successful');
        console.log(`   Uploaded ${uploadResponse.data.images.length} images`);
        uploadResponse.data.images.forEach((img, index) => {
          console.log(`   Image ${index + 1}:`, img.imageUrl);
        });
      } else {
        console.log('   ❌ Multiple images upload failed');
      }
    } catch (error) {
      console.log('   ❌ Multiple images upload error:', error.response?.data?.message || error.message);
    }
    console.log('');

    // Test 4: Test without authentication (should fail)
    console.log('4. Testing upload without authentication (should fail)');
    try {
      const formData = new FormData();
      const testImagePath = path.join(__dirname, 'test-image.png');
      formData.append('image', fs.createReadStream(testImagePath));

      await axios.post(`${API_BASE}/upload/image`, formData, {
        headers: formData.getHeaders()
      });
      console.log('   ❌ Upload without auth should have failed');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('   ✅ Upload properly protected - requires authentication');
      } else {
        console.log('   ❌ Unexpected error:', error.response?.status, error.response?.data);
      }
    }
    console.log('');

    // Clean up test file
    const testImagePath = path.join(__dirname, 'test-image.png');
    if (fs.existsSync(testImagePath)) {
      fs.unlinkSync(testImagePath);
    }

  } catch (error) {
    console.error('Upload Test Error:', error.response?.data || error.message);
  }
}

testUpload(); 