const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testAPI() {
  try {
    console.log('Testing API endpoints...\n');

    // Test 1: Get all products (debug endpoint)
    console.log('1. Testing /api/products/debug/all');
    const debugResponse = await axios.get(`${API_BASE}/products/debug/all`);
    console.log(`   Found ${debugResponse.data.totalProducts} products in database`);
    console.log('   Products:', debugResponse.data.products.map(p => ({ id: p._id, name: p.name, availability: p.availability })));
    console.log('');

    // Test 2: Get products with filters
    console.log('2. Testing /api/products');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    console.log(`   Found ${productsResponse.data.products.length} available products`);
    console.log('   Pagination:', productsResponse.data.pagination);
    console.log('');

    // Test 3: Get categories
    console.log('3. Testing /api/products/categories');
    const categoriesResponse = await axios.get(`${API_BASE}/products/categories`);
    console.log('   Categories:', categoriesResponse.data.categories);
    console.log('');

    // Test 4: Get featured products
    console.log('4. Testing /api/products/featured');
    const featuredResponse = await axios.get(`${API_BASE}/products/featured`);
    console.log(`   Found ${featuredResponse.data.length} featured products`);
    console.log('');

    // Test 5: Get products by category (tuxedo)
    console.log('5. Testing /api/products/category/tuxedo');
    const categoryResponse = await axios.get(`${API_BASE}/products/category/tuxedo`);
    console.log(`   Found ${categoryResponse.data.products.length} tuxedo products`);
    console.log('   Pagination:', categoryResponse.data.pagination);
    console.log('');

    // Test 6: Test cart without authentication (should fail)
    console.log('6. Testing /api/cart (without auth - should fail)');
    try {
      await axios.get(`${API_BASE}/cart`);
      console.log('   ❌ Cart access without auth should have failed');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('   ✅ Cart properly protected - requires authentication');
      } else {
        console.log('   ❌ Unexpected error:', error.response?.status, error.response?.data);
      }
    }
    console.log('');

  } catch (error) {
    console.error('API Test Error:', error.response?.data || error.message);
  }
}

testAPI(); 