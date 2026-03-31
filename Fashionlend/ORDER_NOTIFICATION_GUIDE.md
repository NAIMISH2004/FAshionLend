# Order Placement and Owner Notification System

## Overview

This system handles order placement, MongoDB storage, and automatic notifications to product owners when orders are placed. The system is designed for a fashion rental platform where multiple product owners can list their items.

## Features

### ✅ Order Placement
- Complete checkout process with validation
- MongoDB storage with comprehensive order details
- Automatic calculation of totals (subtotal, tax, shipping)
- Support for advance payments
- Multiple payment methods (COD, Online, Card)

### ✅ Owner Notifications
- Automatic email notifications to product owners
- SMS notifications (configurable)
- Console logging for debugging
- Notification status tracking in database
- Owner-specific order filtering

### ✅ Owner Dashboard
- Real-time order management
- Revenue tracking
- Order status monitoring
- Notification status display
- Customer information access

## Database Schema

### Order Model Enhancements

```javascript
// New fields added to Order model
ownerNotifications: [{
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notified: {
    type: Boolean,
    default: false
  },
  notifiedAt: Date,
  products: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    productName: String,
    quantity: Number
  }]
}]
```

### Product Model Enhancements

```javascript
// New field added to Product model
owner: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true
}
```

## API Endpoints

### Order Creation
```
POST /api/orders
```
Creates a new order and sends notifications to product owners.

**Request Body:**
```javascript
{
  items: [{
    productId: "product_id",
    quantity: 1,
    rentalDuration: 3,
    size: "M",
    color: "Red",
    rentalPrice: 1000,
    totalPrice: 3000
  }],
  rentalDates: {
    startDate: "2024-01-15",
    endDate: "2024-01-18"
  },
  shippingAddress: {
    street: "123 Main St",
    city: "Mumbai",
    state: "Maharashtra",
    zipCode: "400001",
    country: "India",
    phone: "9876543210"
  },
  paymentMethod: "cod",
  advancePayment: 0
}
```

### Owner Orders
```
GET /api/orders/owner
```
Returns orders where the authenticated user is a product owner.

### Admin Orders (Enhanced)
```
GET /api/admin/orders?ownerId=user_id
```
Returns all orders with optional filtering by owner.

## Email Notification System

### Configuration

Add these environment variables to your `.env` file:

```env
# Email Configuration
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_email_app_password
FRONTEND_URL=http://localhost:3000

# SMS Configuration (Optional)
SMS_ENABLED=false
```

### Email Template

The system sends professional HTML emails with:
- Order details and ID
- Customer information
- Product details
- Rental dates
- Shipping address
- Payment information
- Direct link to dashboard

### SMS Notifications

SMS notifications are optional and can be enabled by setting `SMS_ENABLED=true`. The system will send concise SMS messages with order details.

## Frontend Integration

### Checkout Page
The checkout page (`/checkout`) includes:
- Order summary with cart items
- Shipping address form
- Rental dates selection
- Payment method selection
- Order placement with loading states

### Owner Dashboard
The owner dashboard (`/owner-dashboard`) includes:
- Order statistics and revenue
- Recent orders table
- Notification status tracking
- Customer information display

## Setup Instructions

### 1. Install Dependencies
```bash
npm install nodemailer
```

### 2. Configure Environment Variables
```bash
# Copy env.example to .env
cp env.example .env

# Edit .env with your email credentials
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_email_app_password
FRONTEND_URL=http://localhost:3000
```

### 3. Update Product Owners
Ensure all products have an `owner` field set to a valid user ID.

### 4. Test the System
```bash
# Run the test script
node test-order-placement.js
```

## Testing

### Manual Testing
1. Add products to cart as a customer
2. Complete checkout process
3. Check console for notification logs
4. Login as product owner to view orders
5. Check email inbox for notifications

### Automated Testing
Use the provided test script:
```bash
node test-order-placement.js
```

## Troubleshooting

### Common Issues

1. **Email not sending**
   - Check EMAIL_USER and EMAIL_PASSWORD in .env
   - Ensure Gmail app password is used (not regular password)
   - Check console for email errors

2. **Owner not receiving notifications**
   - Verify product has correct owner field
   - Check owner's email address in database
   - Review notification logs in console

3. **Orders not appearing in owner dashboard**
   - Ensure user is logged in as owner
   - Check if user owns products in the order
   - Verify API endpoint permissions

### Debug Mode

Enable detailed logging by checking console output:
```
=== ORDER NOTIFICATION FOR OWNER ===
Owner: John Doe
Email: john@example.com
Order ID: 507f1f77bcf86cd799439011
Total Amount: ₹5000
Products:
  - Designer Lehenga (Qty: 1)
=====================================
```

## Security Considerations

1. **Authentication**: All endpoints require valid JWT tokens
2. **Authorization**: Owner endpoints check user role
3. **Data Validation**: All input data is validated
4. **Error Handling**: Comprehensive error handling prevents data leaks

## Performance Optimization

1. **Database Indexing**: Ensure indexes on frequently queried fields
2. **Email Queuing**: Consider implementing email queuing for high volume
3. **Caching**: Cache frequently accessed order data
4. **Pagination**: All list endpoints support pagination

## Future Enhancements

1. **Real-time Notifications**: WebSocket integration for instant updates
2. **Push Notifications**: Mobile app notifications
3. **Email Templates**: Customizable email templates
4. **Analytics**: Order analytics and reporting
5. **Multi-language**: Internationalization support

## Support

For issues or questions:
1. Check the console logs for error messages
2. Verify environment variable configuration
3. Test with the provided test script
4. Review the API documentation

---

**Note**: This system is designed for a fashion rental platform and can be customized for other multi-vendor marketplaces. 