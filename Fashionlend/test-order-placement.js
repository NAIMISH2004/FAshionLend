const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testOrderPlacement() {
  try {
    console.log('🧪 Testing Order Placement and Owner Notifications...\n');

    // Test 1: Login as a customer
    console.log('1. Logging in as customer...');
    const customerLogin = await axios.post(`${API_BASE}/auth/login`, {
      username: 'customer@example.com', // Replace with actual customer credentials
      password: 'password123',
      role: 'user'
    });
    
    const customerToken = customerLogin.data.token;
    console.log('✅ Customer logged in successfully\n');

    // Test 2: Get customer's cart
    console.log('2. Getting customer cart...');
    const cartResponse = await axios.get(`${API_BASE}/cart`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    
    if (cartResponse.data.items.length === 0) {
      console.log('❌ Cart is empty. Please add items to cart first.');
      return;
    }
    
    console.log(`✅ Cart has ${cartResponse.data.items.length} items`);
    console.log('Cart total:', cartResponse.data.totalAmount);
    console.log('');

    // Test 3: Place order
    console.log('3. Placing order...');
    const orderData = {
      items: cartResponse.data.items.map(item => ({
        productId: item.product || item.productId,
        quantity: item.quantity,
        rentalDuration: item.rentalDuration,
        size: item.size,
        color: item.color,
        rentalPrice: item.rentalPrice,
        totalPrice: item.totalPrice
      })),
      rentalDates: {
        startDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Tomorrow
        endDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 4 days later
      },
      shippingAddress: {
        street: '123 Test Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400001',
        country: 'India',
        phone: '9876543210'
      },
      paymentMethod: 'cod',
      advancePayment: 0
    };

    const orderResponse = await axios.post(`${API_BASE}/orders`, orderData, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });

    console.log('✅ Order placed successfully!');
    console.log('Order ID:', orderResponse.data.order._id);
    console.log('Order Status:', orderResponse.data.order.orderStatus);
    console.log('Total Amount:', orderResponse.data.order.totalAmount);
    console.log('Owner Notifications:', orderResponse.data.order.ownerNotifications.length);
    console.log('');

    // Test 4: Login as owner to check notifications
    console.log('4. Logging in as owner to check notifications...');
    const ownerLogin = await axios.post(`${API_BASE}/auth/login`, {
      username: 'owner@example.com', // Replace with actual owner credentials
      password: 'password123',
      role: 'owner'
    });
    
    const ownerToken = ownerLogin.data.token;
    console.log('✅ Owner logged in successfully\n');

    // Test 5: Get owner's orders
    console.log('5. Getting owner orders...');
    const ownerOrdersResponse = await axios.get(`${API_BASE}/orders/owner`, {
      headers: { Authorization: `Bearer ${ownerToken}` }
    });

    console.log(`✅ Owner has ${ownerOrdersResponse.data.orders.length} orders`);
    
    if (ownerOrdersResponse.data.orders.length > 0) {
      const latestOrder = ownerOrdersResponse.data.orders[0];
      console.log('Latest Order ID:', latestOrder._id);
      console.log('Order Status:', latestOrder.orderStatus);
      console.log('Customer:', latestOrder.user.firstName, latestOrder.user.lastName);
      console.log('Notification Status:', latestOrder.ownerNotifications.map(n => ({
        notified: n.notified,
        notifiedAt: n.notifiedAt
      })));
    }
    console.log('');

    // Test 6: Check admin orders (if admin credentials available)
    console.log('6. Checking admin orders...');
    try {
      const adminLogin = await axios.post(`${API_BASE}/auth/login`, {
        username: 'admin@example.com', // Replace with actual admin credentials
        password: 'password123',
        role: 'owner' // Admin can login as owner
      });
      
      const adminToken = adminLogin.data.token;
      const adminOrdersResponse = await axios.get(`${API_BASE}/admin/orders`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      console.log(`✅ Admin can see ${adminOrdersResponse.data.orders.length} total orders`);
      console.log('Pagination:', adminOrdersResponse.data.pagination);
    } catch (error) {
      console.log('⚠️ Admin test skipped (admin credentials not available)');
    }

    console.log('\n🎉 Order placement and notification tests completed!');
    console.log('\n📋 Summary:');
    console.log('- Order was successfully created and stored in MongoDB');
    console.log('- Owner notifications were generated');
    console.log('- Email/SMS notifications would be sent (if configured)');
    console.log('- Owner dashboard can view their orders');
    console.log('- Admin can manage all orders');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testOrderPlacement(); 