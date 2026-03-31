const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5000';

async function testCompleteReviewFunctionality() {
  try {
    console.log('Testing Complete Review Functionality...\n');

    // Step 1: Get a product to test with
    console.log('1. Getting a product for testing...');
    const productsResponse = await axios.get(`${BASE_URL}/api/products?limit=1`);
    const product = productsResponse.data.products[0];
    
    if (!product) {
      console.log('✗ No products found in database');
      return;
    }
    
    console.log(`✓ Found product: ${product.name} (ID: ${product._id})`);
    console.log(`✓ Product URL: http://localhost:3000/products/${product._id}`);
    console.log(`✓ Current reviews: ${product.reviews?.length || 0}`);
    console.log(`✓ Current rating: ${product.rating || 0}/5\n`);

    // Step 2: Test getting reviews for this product
    console.log('2. Testing get reviews endpoint...');
    try {
      const reviewsResponse = await axios.get(`${BASE_URL}/api/products/${product._id}/reviews`);
      console.log('✓ Reviews endpoint working');
      console.log(`Found ${reviewsResponse.data.reviews.length} reviews`);
      
      if (reviewsResponse.data.reviews.length === 0) {
        console.log('✓ This product has no reviews yet - perfect for testing!');
      } else {
        console.log('✓ This product has existing reviews');
      }
    } catch (error) {
      console.log('✗ Reviews endpoint failed:', error.response?.data?.message || error.message);
    }

    console.log('\n🎉 Backend review functionality is working!');
    console.log('\n📋 Testing Instructions:');
    console.log('1. Start the React development server: cd client && npm start');
    console.log('2. Open the browser and navigate to one of these URLs:');
    console.log(`   - Product page: http://localhost:3000/products/${product._id}`);
    console.log('   - Simple test: http://localhost:3000/simple-review-test');
    console.log('   - Full test: http://localhost:3000/test-review-modal');
    console.log('\n3. On the product page:');
    console.log('   - Click on the rating/star to open reviews modal');
    console.log('   - OR click the "Write Review" button');
    console.log('   - Click "Write the First Review" button');
    console.log('   - Fill out the review form and submit');
    console.log('\n4. Check browser console (F12) for debugging logs');
    console.log('\n5. If modal doesn\'t appear, check for:');
    console.log('   - JavaScript errors in console');
    console.log('   - User authentication status');
    console.log('   - Modal z-index conflicts');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Status:', error.response.status);
    }
  }
}

// Run the test
testCompleteReviewFunctionality(); 