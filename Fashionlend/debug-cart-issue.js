const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function debugCartIssue() {
  try {
    console.log('🔍 Debugging Cart Issue...\n');

    // Step 1: Check if server is running
    console.log('1. Checking server status...');
    try {
      const healthCheck = await axios.get(`${API_BASE}/products`);
      console.log('   ✅ Server is running');
      console.log('   Products available:', healthCheck.data.products?.length || 0);
    } catch (error) {
      console.log('   ❌ Server is not running or not accessible');
      console.log('   Error:', error.message);
      return;
    }

    // Step 2: Test authentication
    console.log('\n2. Testing authentication...');
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        username: 'testuser123@example.com',
        password: 'password123',
        role: 'user'
      });
      
      const authToken = loginResponse.data.token;
      console.log('   ✅ Authentication successful');
      console.log('   User ID:', loginResponse.data.user.id);
      
      // Set auth header
      axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      
      // Step 3: Test cart route
      console.log('\n3. Testing cart route...');
      try {
        const cartResponse = await axios.get(`${API_BASE}/cart`);
        console.log('   ✅ Cart route working');
        console.log('   Cart items:', cartResponse.data.items?.length || 0);
        console.log('   Cart data:', JSON.stringify(cartResponse.data, null, 2));
      } catch (cartError) {
        console.log('   ❌ Cart route failed');
        console.log('   Status:', cartError.response?.status);
        console.log('   Error:', cartError.response?.data || cartError.message);
        
        // Check if it's a JWT issue
        if (cartError.response?.status === 401) {
          console.log('   💡 This appears to be a JWT authentication issue');
          console.log('   💡 Check if JWT_SECRET is set in environment variables');
        }
      }
      
    } catch (authError) {
      console.log('   ❌ Authentication failed');
      console.log('   Error:', authError.response?.data || authError.message);
    }

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}

debugCartIssue(); 