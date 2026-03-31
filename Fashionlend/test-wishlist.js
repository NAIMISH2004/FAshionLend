const axios = require('axios');

// Test wishlist functionality
async function testWishlist() {
  try {
    // First, login to get a token
    console.log('Testing wishlist functionality...');
    
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'testuser@example.com', // Replace with actual test user
      password: 'password123',
      role: 'user'
    });
    
    const token = loginResponse.data.token;
    const config = {
      headers: { Authorization: `Bearer ${token}` }
    };
    
    console.log('Logged in successfully');
    
    // Get current wishlist
    console.log('\n1. Getting current wishlist...');
    const wishlistResponse = await axios.get('http://localhost:5000/api/wishlist', config);
    console.log('Current wishlist:', wishlistResponse.data);
    
    // Get some products to add to wishlist
    console.log('\n2. Getting products...');
    const productsResponse = await axios.get('http://localhost:5000/api/products?limit=5');
    const products = productsResponse.data.products;
    console.log(`Found ${products.length} products`);
    
    if (products.length > 0) {
      const productId = products[0]._id;
      console.log(`\n3. Adding product ${productId} to wishlist...`);
      
      const addResponse = await axios.post(`http://localhost:5000/api/wishlist/add/${productId}`, {}, config);
      console.log('Add response:', addResponse.data);
      
      // Get wishlist again to verify
      console.log('\n4. Getting wishlist after adding...');
      const wishlistAfterResponse = await axios.get('http://localhost:5000/api/wishlist', config);
      console.log('Wishlist after adding:', wishlistAfterResponse.data);
      
      if (products.length > 1) {
        const productId2 = products[1]._id;
        console.log(`\n5. Adding second product ${productId2} to wishlist...`);
        
        const addResponse2 = await axios.post(`http://localhost:5000/api/wishlist/add/${productId2}`, {}, config);
        console.log('Add response 2:', addResponse2.data);
        
        // Get wishlist again to verify
        console.log('\n6. Getting wishlist after adding second product...');
        const wishlistAfter2Response = await axios.get('http://localhost:5000/api/wishlist', config);
        console.log('Wishlist after adding second product:', wishlistAfter2Response.data);
      }
    }
    
  } catch (error) {
    console.error('Test error:', error.response?.data || error.message);
  }
}

testWishlist(); 