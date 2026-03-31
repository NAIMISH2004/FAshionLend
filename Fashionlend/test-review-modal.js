const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5000';

async function testReviewModal() {
  try {
    console.log('Testing Review Modal Functionality...\n');

    // Step 1: Check if server is running and get products
    console.log('1. Checking server and getting products...');
    const productsResponse = await axios.get(`${BASE_URL}/api/products?limit=1`);
    const product = productsResponse.data.products[0];
    
    if (!product) {
      console.log('✗ No products found in database');
      return;
    }
    
    console.log(`✓ Found product: ${product.name} (ID: ${product._id})\n`);

    // Step 2: Test getting reviews (public endpoint)
    console.log('2. Testing get reviews endpoint (public)...');
    try {
      const reviewsResponse = await axios.get(`${BASE_URL}/api/products/${product._id}/reviews`);
      console.log('✓ Reviews endpoint working');
      console.log(`Found ${reviewsResponse.data.reviews.length} reviews`);
    } catch (error) {
      console.log('✗ Reviews endpoint failed:', error.response?.data?.message || error.message);
    }

    // Step 3: Test review submission without auth (should fail)
    console.log('\n3. Testing review submission without auth (should fail)...');
    const reviewData = {
      rating: 5,
      comment: 'This is a test review from the automated test script. Great product!',
      images: []
    };

    try {
      await axios.post(`${BASE_URL}/api/products/${product._id}/reviews`, reviewData);
      console.log('✗ Review submission should have failed without auth');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✓ Review submission correctly requires authentication');
      } else {
        console.log('✗ Unexpected error:', error.response?.data?.message || error.message);
      }
    }

    console.log('\n🎉 Basic review endpoint tests completed!');
    console.log('\nNext steps:');
    console.log('1. Start the React development server: cd client && npm start');
    console.log('2. Open the browser and navigate to a product page');
    console.log('3. Click the review button to test the modal');
    console.log('4. Check browser console for any errors');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Status:', error.response.status);
    }
  }
}

// Run the test
testReviewModal(); 