const axios = require('axios');

// Test server connectivity
async function testServer() {
  try {
    console.log('Testing server connectivity...');
    
    // Test basic server response
    const response = await axios.get('http://localhost:5000/api/products');
    console.log('Server is responding:', response.status);
    console.log('Products count:', response.data.products?.length || 0);
    
    // Test if server is accessible from frontend
    const frontendResponse = await axios.get('http://localhost:3000');
    console.log('Frontend is accessible:', frontendResponse.status);
    
  } catch (error) {
    console.error('Server test error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('Server is not running on port 5000');
    }
  }
}

testServer(); 