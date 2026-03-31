const axios = require('axios');

// Test wishlist functionality with multiple products
async function testWishlistMultiple() {
  try {
    // First, login to get a token
    console.log('Testing wishlist functionality with multiple products...');
    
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
    console.log('Current wishlist count:', wishlistResponse.data.count);
    console.log('Current wishlist products:', wishlistResponse.data.wishlist.length);
    
    // Get some products to add to wishlist
    console.log('\n2. Getting products...');
    const productsResponse = await axios.get('http://localhost:5000/api/products?limit=10');
    const products = productsResponse.data.products;
    console.log(`Found ${products.length} products`);
    
    if (products.length >= 3) {
      // Test adding first product
      const productId1 = products[0]._id;
      console.log(`\n3. Adding first product ${productId1} to wishlist...`);
      
      const addResponse1 = await axios.post(`http://localhost:5000/api/wishlist/add/${productId1}`, {}, config);
      console.log('Add response 1:', addResponse1.data.message);
      console.log('Wishlist count after first add:', addResponse1.data.count);
      console.log('Wishlist products after first add:', addResponse1.data.wishlist.length);
      
      // Test adding second product
      const productId2 = products[1]._id;
      console.log(`\n4. Adding second product ${productId2} to wishlist...`);
      
      const addResponse2 = await axios.post(`http://localhost:5000/api/wishlist/add/${productId2}`, {}, config);
      console.log('Add response 2:', addResponse2.data.message);
      console.log('Wishlist count after second add:', addResponse2.data.count);
      console.log('Wishlist products after second add:', addResponse2.data.wishlist.length);
      
      // Test adding third product
      const productId3 = products[2]._id;
      console.log(`\n5. Adding third product ${productId3} to wishlist...`);
      
      const addResponse3 = await axios.post(`http://localhost:5000/api/wishlist/add/${productId3}`, {}, config);
      console.log('Add response 3:', addResponse3.data.message);
      console.log('Wishlist count after third add:', addResponse3.data.count);
      console.log('Wishlist products after third add:', addResponse3.data.wishlist.length);
      
      // Get wishlist again to verify all products are there
      console.log('\n6. Getting wishlist to verify all products...');
      const wishlistAfterResponse = await axios.get('http://localhost:5000/api/wishlist', config);
      console.log('Final wishlist count:', wishlistAfterResponse.data.count);
      console.log('Final wishlist products:', wishlistAfterResponse.data.wishlist.length);
      
      // Display all products in wishlist
      console.log('\n7. Products in wishlist:');
      wishlistAfterResponse.data.wishlist.forEach((item, index) => {
        console.log(`${index + 1}. ${item.product.name} (ID: ${item.product._id})`);
      });
      
      // Test removing one product
      console.log(`\n8. Removing first product ${productId1} from wishlist...`);
      const removeResponse = await axios.delete(`http://localhost:5000/api/wishlist/remove/${productId1}`, config);
      console.log('Remove response:', removeResponse.data.message);
      console.log('Wishlist count after removal:', removeResponse.data.count);
      console.log('Wishlist products after removal:', removeResponse.data.wishlist.length);
      
      // Verify remaining products
      console.log('\n9. Remaining products in wishlist:');
      removeResponse.data.wishlist.forEach((item, index) => {
        console.log(`${index + 1}. ${item.product.name} (ID: ${item.product._id})`);
      });
      
      // Test adding the same product again
      console.log(`\n10. Adding first product ${productId1} again to wishlist...`);
      const addResponse4 = await axios.post(`http://localhost:5000/api/wishlist/add/${productId1}`, {}, config);
      console.log('Add response 4:', addResponse4.data.message);
      console.log('Wishlist count after re-adding:', addResponse4.data.count);
      console.log('Wishlist products after re-adding:', addResponse4.data.wishlist.length);
      
      // Final verification
      console.log('\n11. Final wishlist verification:');
      const finalWishlistResponse = await axios.get('http://localhost:5000/api/wishlist', config);
      console.log('Final wishlist count:', finalWishlistResponse.data.count);
      console.log('Final wishlist products:', finalWishlistResponse.data.wishlist.length);
      
      console.log('\n12. All products in final wishlist:');
      finalWishlistResponse.data.wishlist.forEach((item, index) => {
        console.log(`${index + 1}. ${item.product.name} (ID: ${item.product._id})`);
      });
      
      console.log('\n✅ Wishlist multiple products test completed successfully!');
    } else {
      console.log('Not enough products available for testing');
    }
    
  } catch (error) {
    console.error('Test error:', error.response?.data || error.message);
  }
}

testWishlistMultiple(); 