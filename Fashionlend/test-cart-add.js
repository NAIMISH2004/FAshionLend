const axios = require('axios');

// Test cart add functionality
async function testCartAdd() {
  try {
    console.log('Testing cart add functionality...');
    
    // Register a new test user with unique credentials
    const timestamp = Date.now();
    const testUser = {
      username: `testuser${timestamp}`,
      email: `testuser${timestamp}@example.com`,
      phoneNumber: `123456789${timestamp % 1000}`,
      password: 'password123',
      firstName: 'Test',
      lastName: 'User',
      role: 'user'
    };
    
    console.log('Registering new test user:', testUser.username);
    const registerResponse = await axios.post('http://localhost:5000/api/auth/register', testUser);
    
    const token = registerResponse.data.token;
    console.log('Registration successful, token received');
    
    // Set the authorization header
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Get a product to add to cart
    console.log('Fetching products...');
    const productsResponse = await axios.get('http://localhost:5000/api/products');
    const product = productsResponse.data.products[0];
    
    if (!product) {
      console.log('No products found');
      return;
    }
    
    console.log('Found product:', product.name);
    console.log('Product sizes:', product.sizes);
    
    // Try to add to cart
    const cartData = {
      productId: product._id,
      quantity: 1,
      size: product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size',
      color: product.colors && product.colors.length > 0 ? product.colors[0] : '',
      rentalDuration: 1
    };
    
    console.log('Adding to cart with data:', cartData);
    
    const cartAddResponse = await axios.post('http://localhost:5000/api/cart/add', cartData);
    
    console.log('Cart add successful:', cartAddResponse.data);
    
    // Get cart to verify
    const cartResponse = await axios.get('http://localhost:5000/api/cart');
    console.log('Cart contents:', cartResponse.data);
    
  } catch (error) {
    console.error('Error status:', error.response?.status);
    console.error('Error:', error.response?.data || error.message);
  }
}

testCartAdd(); 