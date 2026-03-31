# Track Order Functionality Guide

## Overview

The Track Order functionality allows customers to track their rental orders using their Order ID and phone number. It also provides owners with the ability to update order status, add tracking numbers, and maintain a complete tracking history.

## Features

### For Customers
- **Public Order Tracking**: Track orders without logging in using Order ID and phone number
- **Detailed Order Information**: View complete order details, status, and timeline
- **Real-time Updates**: See the latest order status and tracking information
- **Order Timeline**: Visual timeline showing all status changes and updates

### For Owners
- **Status Updates**: Update order status (pending, confirmed, shipped, delivered, returned, cancelled)
- **Tracking Numbers**: Add or update tracking numbers for shipments
- **Notes**: Add notes and comments to orders
- **Permission-based Access**: Only owners can update orders for their own products

## API Endpoints

### 1. Track Order (Public)
```
GET /api/orders/track
```

**Parameters:**
- `orderId` (required): The order ID to track
- `phoneNumber` (required): The phone number used for the order

**Response:**
```json
{
  "_id": "order_id",
  "orderStatus": "pending",
  "paymentStatus": "pending",
  "totalAmount": 1500,
  "user": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  },
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "phone": "9876543210"
  },
  "items": [...],
  "trackingHistory": [...],
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 2. Owner Update Order (Private)
```
PUT /api/orders/:id/owner-update
```

**Headers:**
- `Authorization: Bearer <token>`

**Body:**
```json
{
  "orderStatus": "shipped",
  "trackingNumber": "TRK123456789",
  "notes": "Package shipped via Express Delivery"
}
```

**Response:**
```json
{
  "message": "Order updated successfully",
  "order": { ... }
}
```

## Database Schema Updates

### Order Model Enhancements

Added `trackingHistory` field to the Order model:

```javascript
trackingHistory: [{
  status: {
    type: String,
    required: true,
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled']
  },
  description: String,
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}]
```

## Frontend Components

### 1. TrackOrder Page (`client/src/pages/TrackOrder.js`)

**Features:**
- Search form for Order ID and phone number
- Detailed order information display
- Order timeline with visual indicators
- Owner update form (for authorized users)
- Responsive design for mobile devices

**Key Functions:**
- `handleSearch()`: Search for orders using Order ID and phone number
- `handleUpdateOrder()`: Update order status (owners only)
- `canUpdateOrder()`: Check if current user can update the order

### 2. Support Page (`client/src/pages/Support.js`)

**Features:**
- Contact information
- Frequently asked questions
- Service highlights
- Responsive design

## CSS Styling

### Timeline Component Styles

Added timeline styles to `client/src/index.css`:

```css
.timeline {
  position: relative;
  padding-left: 30px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 15px;
  top: 0;
  bottom: 0;
  width: 2px;
  background-color: #dee2e6;
}

.timeline-item {
  position: relative;
  margin-bottom: 20px;
}

.timeline-marker {
  position: absolute;
  left: -22px;
  top: 0;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px #dee2e6;
}

.timeline-content {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 15px;
  margin-left: 10px;
  border-left: 3px solid #007bff;
}
```

## Usage Examples

### 1. Customer Tracking Order

1. Navigate to `/track-order`
2. Enter Order ID (found in order confirmation email)
3. Enter phone number used for the order
4. Click "Track Order"
5. View order details and timeline

### 2. Owner Updating Order

1. Navigate to `/track-order`
2. Search for the order using Order ID and phone number
3. Click "Update Status" button (only visible to owners)
4. Select new order status
5. Add tracking number (optional)
6. Add notes (optional)
7. Click "Update Order"

## Security Features

### 1. Public Access Control
- Track order endpoint is public but requires valid Order ID and phone number
- No sensitive information exposed without proper authentication

### 2. Owner Authorization
- Only owners can update orders for their own products
- Admin users can update any order
- Regular customers cannot update orders

### 3. Input Validation
- Order ID format validation
- Phone number validation
- Status enum validation

## Error Handling

### Common Error Responses

**400 Bad Request:**
```json
{
  "message": "Order ID and phone number are required"
}
```

**404 Not Found:**
```json
{
  "message": "Order not found. Please check your Order ID and phone number."
}
```

**403 Forbidden:**
```json
{
  "message": "You can only update orders for your own products."
}
```

## Testing

### Test Script
Use `test-track-order.js` to test the functionality:

```bash
node test-track-order.js
```

**Test Cases:**
1. Valid order tracking
2. Invalid credentials handling
3. Missing parameters handling
4. Owner update functionality

## Integration Points

### 1. Order Creation
- Automatically creates initial tracking history entry
- Sets initial status to "pending"

### 2. Order Updates
- Maintains complete tracking history
- Updates `updatedAt` timestamp
- Sends notifications (if configured)

### 3. Navigation
- Added to navbar as "Track Order"
- Accessible from any page
- No authentication required for tracking

## Future Enhancements

### Potential Improvements
1. **Email Notifications**: Send status update emails to customers
2. **SMS Notifications**: Send SMS updates for status changes
3. **Real-time Updates**: WebSocket integration for live updates
4. **Delivery Estimates**: Add estimated delivery dates
5. **Return Tracking**: Track return shipments
6. **Analytics**: Track order status patterns and delivery times

### Additional Features
1. **Bulk Updates**: Allow owners to update multiple orders
2. **Status Templates**: Predefined status update templates
3. **Photo Attachments**: Allow owners to attach photos (delivery proof, etc.)
4. **Customer Feedback**: Allow customers to rate delivery experience

## Troubleshooting

### Common Issues

1. **Order Not Found**
   - Verify Order ID format (24-character hex string)
   - Check phone number matches order
   - Ensure order exists in database

2. **Update Permission Denied**
   - Verify user is owner of products in order
   - Check user role and permissions
   - Ensure proper authentication

3. **Timeline Not Displaying**
   - Check if `trackingHistory` exists in order
   - Verify CSS styles are loaded
   - Check browser console for errors

### Debug Steps

1. Check server logs for API errors
2. Verify database connection
3. Test API endpoints directly
4. Check frontend console for JavaScript errors
5. Validate order data structure

## Conclusion

The Track Order functionality provides a comprehensive solution for order tracking and management. It balances security with accessibility, allowing customers to track orders without authentication while maintaining proper authorization for updates. The tracking history feature ensures complete audit trails for all order status changes. 