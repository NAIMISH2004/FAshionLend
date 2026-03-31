const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testCartFinal() {
  try {
    console.log('🎉 Final Cart Functionality Test...\n');

    // Step 1: Login
    console.log('1. Logging in...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      username: 'testuser123@example.com',
      password: 'password123',
      role: 'user'
    });
    
    const authToken = loginResponse.data.token;
    console.log('   ✅ Login successful');
    console.log('   User ID:', loginResponse.data.user.id);
    
    // Set auth header
    axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

    // Step 2: Get cart (should work now)
    console.log('\n2. Getting cart...');
    const cartResponse = await axios.get(`${API_BASE}/cart`);
    console.log('   ✅ Cart retrieved successfully');
    console.log('   Items in cart:', cartResponse.data.items?.length || 0);
    console.log('   Total amount:', cartResponse.data.totalAmount);

    // Step 3: Get a product
    console.log('\n3. Getting a product...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    const product = productsResponse.data.products[0];
    console.log('   ✅ Product retrieved:', product.name);
    console.log('   Product ID:', product._id);
    console.log('   Available sizes:', product.sizes);

    // Step 4: Add product to cart with valid size
    console.log('\n4. Adding product to cart...');
    const validSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size';
    console.log('   Using size:', validSize);
    
    const cartItem = {
      productId: product._id,
      quantity: 1,
      size: validSize,
      color: product.colors && product.colors.length > 0 ? product.colors[0] : 'Default',
      rentalDuration: 3,
      rentalPrice: product.rentalPrice,
      productName: product.name,
      productImage: product.images[0]
    };

    const addToCartResponse = await axios.post(`${API_BASE}/cart/add`, cartItem);
    console.log('   ✅ Product added to cart successfully');
    console.log('   Items in cart:', addToCartResponse.data.cart.length);
    console.log('   Total amount:', addToCartResponse.data.totalAmount);

    // Step 5: Get cart again to verify
    console.log('\n5. Verifying cart contents...');
    const updatedCartResponse = await axios.get(`${API_BASE}/cart`);
    console.log('   ✅ Cart verification successful');
    console.log('   Items in cart:', updatedCartResponse.data.items.length);
    console.log('   Total amount:', updatedCartResponse.data.totalAmount);
    console.log('   First item:', updatedCartResponse.data.items[0]);

    console.log('\n🎉 All cart functionality tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testCartFinal(); 