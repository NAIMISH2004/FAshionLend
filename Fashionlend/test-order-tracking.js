const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5000/api';
const TEST_PHONE = '1234567890'; // Replace with a real phone number from your database

async function testOrderTracking() {
  console.log('Testing Order Tracking Functionality...\n');

  try {
    // First, let's get a list of orders to test with
    console.log('1. Getting list of orders...');
    const ordersResponse = await axios.get(`${BASE_URL}/orders`, {
      headers: {
        'Authorization': 'Bearer YOUR_TOKEN_HERE' // Replace with actual token
      }
    });

    if (ordersResponse.data.orders && ordersResponse.data.orders.length > 0) {
      const testOrder = ordersResponse.data.orders[0];
      const fullOrderId = testOrder._id;
      const shortOrderId = fullOrderId.slice(-6);
      
      console.log(`Found test order:`);
      console.log(`  Full ID: ${fullOrderId}`);
      console.log(`  Short ID: ${shortOrderId}`);
      console.log(`  Phone: ${testOrder.shippingAddress.phone}\n`);

      // Test with full order ID
      console.log('2. Testing with full order ID...');
      try {
        const fullIdResponse = await axios.get(`${BASE_URL}/orders/track`, {
          params: {
            orderId: fullOrderId,
            phoneNumber: testOrder.shippingAddress.phone
          }
        });
        console.log('✅ Full order ID tracking works!');
        console.log(`   Order found: ${fullIdResponse.data._id}`);
      } catch (error) {
        console.log('❌ Full order ID tracking failed:', error.response?.data?.message || error.message);
      }

      // Test with short order ID
      console.log('\n3. Testing with short order ID...');
      try {
        const shortIdResponse = await axios.get(`${BASE_URL}/orders/track`, {
          params: {
            orderId: shortOrderId,
            phoneNumber: testOrder.shippingAddress.phone
          }
        });
        console.log('✅ Short order ID tracking works!');
        console.log(`   Order found: ${shortIdResponse.data._id}`);
      } catch (error) {
        console.log('❌ Short order ID tracking failed:', error.response?.data?.message || error.message);
      }

      // Test with short order ID with # symbol
      console.log('\n4. Testing with short order ID with # symbol...');
      try {
        const hashIdResponse = await axios.get(`${BASE_URL}/orders/track`, {
          params: {
            orderId: `#${shortOrderId}`,
            phoneNumber: testOrder.shippingAddress.phone
          }
        });
        console.log('✅ Short order ID with # symbol tracking works!');
        console.log(`   Order found: ${hashIdResponse.data._id}`);
      } catch (error) {
        console.log('❌ Short order ID with # symbol tracking failed:', error.response?.data?.message || error.message);
      }

    } else {
      console.log('No orders found in the database to test with.');
    }

  } catch (error) {
    console.error('Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testOrderTracking(); 