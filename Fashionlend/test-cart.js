const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

// Test user credentials
const testUser = {
  username: 'testuser123',
  email: 'testuser123@example.com',
  phoneNumber: '1234567890',
  password: 'password123',
  firstName: 'Test',
  lastName: 'User',
  role: 'user'
};

let authToken = null;

async function testCartWithAuth() {
  try {
    console.log('Testing Cart functionality with authentication...\n');

    // Step 1: Register a new user
    console.log('1. Registering new user...');
    try {
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, testUser);
      authToken = registerResponse.data.token;
      console.log('   ✅ Registration successful');
      console.log('   User ID:', registerResponse.data.user.id);
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
        console.log('   ℹ️  User already exists, trying to login...');
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
          username: testUser.email,
          password: testUser.password,
          role: testUser.role
        });
        authToken = loginResponse.data.token;
        console.log('   ✅ Login successful');
        console.log('   User ID:', loginResponse.data.user.id);
      } else {
        throw error;
      }
    }
    console.log('');

    // Set auth header for subsequent requests
    axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

    // Step 2: Get cart (should be empty initially)
    console.log('2. Getting cart...');
    const cartResponse = await axios.get(`${API_BASE}/cart`);
    console.log('   ✅ Cart retrieved successfully');
    console.log('   Items in cart:', cartResponse.data.items.length);
    console.log('   Total amount:', cartResponse.data.totalAmount);
    console.log('');

    // Step 3: Get a product to add to cart
    console.log('3. Getting a product...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    const product = productsResponse.data.products[0];
    console.log('   ✅ Product retrieved:', product.name);
    console.log('   Product ID:', product._id);
    console.log('');

    // Step 4: Add product to cart
    console.log('4. Adding product to cart...');
    const cartItem = {
      productId: product._id,
      quantity: 2,
      size: 'M',
      color: 'Black',
      rentalDuration: 3,
      rentalPrice: product.rentalPrice,
      productName: product.name,
      productImage: product.images[0]
    };

    const addToCartResponse = await axios.post(`${API_BASE}/cart/add`, cartItem);
    console.log('   ✅ Product added to cart successfully');
    console.log('   Items in cart:', addToCartResponse.data.cart.length);
    console.log('   Total amount:', addToCartResponse.data.totalAmount);
    console.log('');

    // Step 5: Get cart again to verify item was added
    console.log('5. Verifying cart contents...');
    const updatedCartResponse = await axios.get(`${API_BASE}/cart`);
    console.log('   ✅ Cart verification successful');
    console.log('   Items in cart:', updatedCartResponse.data.items.length);
    console.log('   Total amount:', updatedCartResponse.data.totalAmount);
    console.log('   First item:', updatedCartResponse.data.items[0]);
    console.log('');

    // Step 6: Update cart item
    console.log('6. Updating cart item...');
    const updateResponse = await axios.put(`${API_BASE}/cart/update/${product._id}`, {
      quantity: 3,
      rentalDuration: 5
    });
    console.log('   ✅ Cart item updated successfully');
    console.log('   Updated total amount:', updateResponse.data.totalAmount);
    console.log('');

    // Step 7: Remove item from cart
    console.log('7. Removing item from cart...');
    const removeResponse = await axios.delete(`${API_BASE}/cart/remove/${product._id}`);
    console.log('   ✅ Item removed from cart successfully');
    console.log('   Items in cart:', removeResponse.data.cart.length);
    console.log('   Total amount:', removeResponse.data.totalAmount);
    console.log('');

    console.log('🎉 All cart tests passed successfully!');

  } catch (error) {
    console.error('❌ Cart test failed:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      console.log('   💡 Make sure you have a test user created with email: test@example.com');
    }
  }
}

testCartWithAuth(); 