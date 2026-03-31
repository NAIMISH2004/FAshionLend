const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5000';

async function testProductDetailReview() {
  try {
    console.log('Testing Product Detail Review Functionality...\n');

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

    console.log('\n🎉 Product detail review test completed!');
    console.log('\nNext steps:');
    console.log('1. Start the React development server: cd client && npm start');
    console.log(`2. Open the browser and navigate to: http://localhost:3000/products/${product._id}`);
    console.log('3. Click on the rating/star to open the reviews modal');
    console.log('4. Click "Write the First Review" or "Write a Review" button');
    console.log('5. Fill out the review form and submit');
    console.log('6. Check browser console for any errors or debugging logs');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Status:', error.response.status);
    }
  }
}

// Run the test
testProductDetailReview(); 