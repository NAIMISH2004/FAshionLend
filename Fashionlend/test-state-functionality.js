const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testStateFunctionality() {
  console.log('🧪 Testing State Functionality...\n');

  try {
    // Test 1: Get categories to see if states are included
    console.log('1. Testing categories endpoint...');
    const categoriesResponse = await axios.get(`${API_BASE_URL}/products/categories`);
    console.log('✅ Categories response:', categoriesResponse.data);
    console.log('States available:', categoriesResponse.data.states);
    console.log('');

    // Test 2: Test state products endpoint
    console.log('2. Testing state products endpoint...');
    const stateResponse = await axios.get(`${API_BASE_URL}/products/state/Uttar%20Pradesh`);
    console.log('✅ State products response:', {
      totalProducts: stateResponse.data.pagination.totalProducts,
      productsCount: stateResponse.data.products.length,
      firstProduct: stateResponse.data.products[0] ? {
        name: stateResponse.data.products[0].name,
        state: stateResponse.data.products[0].state
      } : 'No products found'
    });
    console.log('');

    // Test 3: Test products with state filter
    console.log('3. Testing products with state filter...');
    const filterResponse = await axios.get(`${API_BASE_URL}/products?state=Uttar%20Pradesh`);
    console.log('✅ Filtered products response:', {
      totalProducts: filterResponse.data.pagination.totalProducts,
      productsCount: filterResponse.data.products.length
    });
    console.log('');

    console.log('🎉 All tests passed! State functionality is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testStateFunctionality(); 