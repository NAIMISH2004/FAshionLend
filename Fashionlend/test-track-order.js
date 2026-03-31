const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5000/api';
const TEST_ORDER_ID = '507f1f77bcf86cd799439011'; // Replace with actual order ID
const TEST_PHONE = '9876543210'; // Replace with actual phone number

async function testTrackOrder() {
  console.log('🧪 Testing Track Order Functionality...\n');

  try {
    // Test 1: Track order with valid credentials
    console.log('1. Testing track order with valid credentials...');
    const response = await axios.get(`${BASE_URL}/orders/track`, {
      params: {
        orderId: TEST_ORDER_ID,
        phoneNumber: TEST_PHONE
      }
    });

    console.log('✅ Track order successful!');
    console.log('Order Details:');
    console.log(`- Order ID: ${response.data._id}`);
    console.log(`- Status: ${response.data.orderStatus}`);
    console.log(`- Customer: ${response.data.user?.firstName} ${response.data.user?.lastName}`);
    console.log(`- Total Amount: ₹${response.data.totalAmount}`);
    console.log(`- Items: ${response.data.items.length}`);
    
    if (response.data.trackingHistory) {
      console.log(`- Tracking History: ${response.data.trackingHistory.length} entries`);
    }

    console.log('\n📋 Full Order Response:');
    console.log(JSON.stringify(response.data, null, 2));

  } catch (error) {
    console.error('❌ Track order failed:', error.response?.data || error.message);
  }

  try {
    // Test 2: Track order with invalid credentials
    console.log('\n2. Testing track order with invalid credentials...');
    await axios.get(`${BASE_URL}/orders/track`, {
      params: {
        orderId: 'invalid-order-id',
        phoneNumber: '0000000000'
      }
    });
    console.log('❌ Should have failed with invalid credentials');
  } catch (error) {
    if (error.response?.status === 404) {
      console.log('✅ Correctly rejected invalid credentials');
    } else {
      console.error('❌ Unexpected error:', error.response?.data || error.message);
    }
  }

  try {
    // Test 3: Track order with missing parameters
    console.log('\n3. Testing track order with missing parameters...');
    await axios.get(`${BASE_URL}/orders/track`, {
      params: {
        orderId: TEST_ORDER_ID
        // Missing phoneNumber
      }
    });
    console.log('❌ Should have failed with missing parameters');
  } catch (error) {
    if (error.response?.status === 400) {
      console.log('✅ Correctly rejected missing parameters');
    } else {
      console.error('❌ Unexpected error:', error.response?.data || error.message);
    }
  }

  console.log('\n🎉 Track Order Testing Complete!');
}

// Run the test
testTrackOrder().catch(console.error); 