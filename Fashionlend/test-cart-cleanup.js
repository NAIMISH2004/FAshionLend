const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testCartCleanup() {
  try {
    console.log('🧹 Testing Cart Cleanup and Fix...\n');

    // Step 1: Login as admin user
    console.log('1. Logging in as admin...');
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        username: 'testuser123@example.com',
        password: 'password123',
        role: 'user'
      });
      
      const authToken = loginResponse.data.token;
      console.log('   ✅ Login successful');
      console.log('   User ID:', loginResponse.data.user.id);
      console.log('   Is Admin:', loginResponse.data.user.isAdmin);
      
      // Set auth header
      axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
    } catch (error) {
      console.log('   ❌ Login failed:', error.response?.data || error.message);
      return;
    }

    // Step 2: Try to access cart (should fail with the current error)
    console.log('\n2. Testing cart access (should fail)...');
    try {
      const cartResponse = await axios.get(`${API_BASE}/cart`);
      console.log('   ❌ Cart access succeeded (unexpected)');
    } catch (error) {
      console.log('   ✅ Cart access failed as expected');
      console.log('   Error:', error.response?.data?.details || error.response?.data?.message);
    }

    // Step 3: Try to clean up invalid cart documents
    console.log('\n3. Attempting cart cleanup...');
    try {
      const cleanupResponse = await axios.post(`${API_BASE}/cart/cleanup`);
      console.log('   ✅ Cart cleanup successful');
      console.log('   Removed documents:', cleanupResponse.data.removedCount);
    } catch (error) {
      if (error.response?.status === 403) {
        console.log('   ℹ️  Cleanup requires admin access, skipping...');
      } else {
        console.log('   ❌ Cleanup failed:', error.response?.data || error.message);
      }
    }

    // Step 4: Test cart access again
    console.log('\n4. Testing cart access after cleanup...');
    try {
      const cartResponse = await axios.get(`${API_BASE}/cart`);
      console.log('   ✅ Cart access successful!');
      console.log('   Cart items:', cartResponse.data.items?.length || 0);
      console.log('   Total items:', cartResponse.data.totalItems);
      console.log('   Total amount:', cartResponse.data.totalAmount);
    } catch (error) {
      console.log('   ❌ Cart access still failing');
      console.log('   Error:', error.response?.data?.details || error.response?.data?.message);
    }

    console.log('\n✅ Cart cleanup test completed');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testCartCleanup(); 