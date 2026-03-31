const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function debugServerError() {
  try {
    console.log('🔍 Debugging Server Error...\n');

    // Step 1: Check if server is running
    console.log('1. Checking server status...');
    try {
      const healthCheck = await axios.get(`${API_BASE}/products`);
      console.log('   ✅ Server is running');
      console.log('   Products available:', healthCheck.data.products?.length || 0);
    } catch (error) {
      console.log('   ❌ Server is not running or not accessible');
      console.log('   Error:', error.message);
      console.log('   💡 Make sure to run: node start-server.js');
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
      console.log('   Token:', authToken.substring(0, 20) + '...');
      
      // Set auth header
      axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      
      // Step 3: Test cart route with detailed error handling
      console.log('\n3. Testing cart route with detailed error handling...');
      try {
        const cartResponse = await axios.get(`${API_BASE}/cart`);
        console.log('   ✅ Cart route working');
        console.log('   Cart items:', cartResponse.data.items?.length || 0);
        console.log('   Cart data:', JSON.stringify(cartResponse.data, null, 2));
      } catch (cartError) {
        console.log('   ❌ Cart route failed');
        console.log('   Status:', cartError.response?.status);
        console.log('   Status Text:', cartError.response?.statusText);
        console.log('   Headers:', cartError.response?.headers);
        console.log('   Error Data:', cartError.response?.data);
        console.log('   Error Message:', cartError.message);
        
        // Try to get more details about the error
        if (cartError.response?.data?.message) {
          console.log('   Server Error Message:', cartError.response.data.message);
        }
        
        // Check if it's a JWT issue
        if (cartError.response?.status === 401) {
          console.log('   💡 This appears to be a JWT authentication issue');
          console.log('   💡 Check if JWT_SECRET is set in environment variables');
        }
        
        // Check if it's a database issue
        if (cartError.response?.status === 500) {
          console.log('   💡 This appears to be a server/database issue');
          console.log('   💡 Check server logs for detailed error information');
          console.log('   💡 Verify MongoDB connection');
        }
      }
      
    } catch (authError) {
      console.log('   ❌ Authentication failed');
      console.log('   Status:', authError.response?.status);
      console.log('   Error:', authError.response?.data || authError.message);
    }

    // Step 4: Test without authentication to see if it's an auth issue
    console.log('\n4. Testing cart route without authentication...');
    try {
      delete axios.defaults.headers.common['Authorization'];
      const cartResponse = await axios.get(`${API_BASE}/cart`);
      console.log('   ❌ Cart route accessible without auth (security issue)');
    } catch (cartError) {
      if (cartError.response?.status === 401) {
        console.log('   ✅ Cart route properly protected (requires authentication)');
      } else {
        console.log('   ❌ Unexpected error:', cartError.response?.status, cartError.response?.data);
      }
    }

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}

debugServerError(); 