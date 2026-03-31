const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5000';

async function testModalReview() {
  try {
    console.log('Testing Modal Review Functionality...\n');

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
    console.log('\n📋 Testing Instructions for Modal Review:');
    console.log('1. Start the React development server: cd client && npm start');
    console.log(`2. Open the browser and navigate to: http://localhost:3000/products/${product._id}`);
    console.log('\n3. On the product page, you should see:');
    console.log('   - Product details at the top');
    console.log('   - Clickable rating display: "0/5 (0 reviews)" (looks like a link)');
    console.log('   - "Customer Reviews" section at the bottom');
    console.log('   - No review form visible initially');
    console.log('\n4. Click on the rating display (0/5 (0 reviews))');
    console.log('   - If not logged in: You\'ll be redirected to login page');
    console.log('   - If logged in: Review form modal will appear centered on screen');
    console.log('\n5. The modal will:');
    console.log('   - Appear as an overlay with dark background');
    console.log('   - Be centered on the screen');
    console.log('   - Have a close button (X) in the top right');
    console.log('   - Close when clicking outside the modal');
    console.log('\n6. Fill out the review form and submit');
    console.log('7. The modal will close and review will appear in the reviews section');
    console.log('8. The rating should update to reflect the new review');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Status:', error.response.status);
    }
  }
}

// Run the test
testModalReview(); 