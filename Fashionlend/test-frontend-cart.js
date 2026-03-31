const axios = require('axios');

// Test frontend cart functionality
async function testFrontendCart() {
  try {
    console.log('Testing frontend cart functionality...');
    
    // First, try to login
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'testuser1754331779175@example.com',
      password: 'password123',
      role: 'user'
    });
    
    const token = loginResponse.data.token;
    console.log('Login successful');
    
    // Set the authorization header (simulating frontend behavior)
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Get products
    const productsResponse = await axios.get('http://localhost:5000/api/products');
    const product = productsResponse.data.products[0];
    
    console.log('Found product:', product.name);
    
    // Try to add to cart (simulating frontend request)
    const cartData = {
      productId: product._id,
      quantity: 1,
      size: product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size',
      color: product.colors && product.colors.length > 0 ? product.colors[0] : '',
      rentalDuration: 1
    };
    
    console.log('Adding to cart with data:', cartData);
    
    const cartAddResponse = await axios.post('http://localhost:5000/api/cart/add', cartData);
    
    console.log('Cart add successful:', cartAddResponse.data.message);
    
    // Get cart to verify
    const cartResponse = await axios.get('http://localhost:5000/api/cart');
    console.log('Cart contents:', cartResponse.data);
    
  } catch (error) {
    console.error('Error status:', error.response?.status);
    console.error('Error:', error.response?.data || error.message);
  }
}

testFrontendCart(); 