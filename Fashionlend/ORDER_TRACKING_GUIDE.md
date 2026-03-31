# Order Tracking System Guide

## Overview
The order tracking system allows users to track their orders using either a shortened Order ID (6 characters) or the full MongoDB ObjectId (24 characters).

## How to Track Orders

### For Customers
1. Go to the "Track Order" page
2. Enter your Order ID in one of these formats:
   - **Shortened ID**: `15603c` (6 characters)
   - **Full ID**: `507f1f77bcf86cd799439011` (24 characters)
   - **With # symbol**: `#15603c` (the # is optional and will be automatically removed)
3. Enter the phone number used when placing the order
4. Click "Track Order"

### For Product Owners
Product owners can also update order statuses:
1. Track the order using the same method as customers
2. If you own products in the order, you'll see an "Update Status" button
3. Click the button to update order status, add tracking numbers, or add notes

## Order ID Formats

### Shortened Order ID
- **Format**: 6 hexadecimal characters (e.g., `15603c`)
- **Where to find**: Displayed on the Orders page as `Order #15603c`
- **Usage**: Can be used directly for tracking

### Full Order ID
- **Format**: 24 hexadecimal characters (e.g., `507f1f77bcf86cd799439011`)
- **Where to find**: 
  - In order confirmation emails
  - Click "Copy Full ID" button on the Orders page
  - In the database
- **Usage**: Can be used directly for tracking

## Recent Improvements

### Backend Changes
- Modified `/api/orders/track` route to accept both full and shortened order IDs
- Added support for 6-character shortened IDs using MongoDB's `$substr` aggregation
- Improved error messages to guide users on valid ID formats

### Frontend Changes
- Updated TrackOrder page to accept both ID formats
- Added "Copy Full ID" button on Orders page for easy access to full order ID
- Improved placeholder text and help messages
- Added automatic removal of # symbol from input

## Technical Implementation

### Backend Logic
```javascript
// Check if it's a full 24-character ObjectId
if (orderId.match(/^[0-9a-fA-F]{24}$/)) {
  // Use direct ObjectId lookup
  order = await Order.findOne({ _id: orderId, 'shippingAddress.phone': phoneNumber });
} else {
  // Use substring matching for shortened IDs
  order = await Order.findOne({
    $expr: {
      $and: [
        { $eq: [{ $substr: ['$_id', -6] }, orderId.toLowerCase()] },
        { $eq: ['$shippingAddress.phone', phoneNumber] }
      ]
    }
  });
}
```

### Frontend Logic
```javascript
// Remove # symbol if present and trim whitespace
const cleanOrderId = searchForm.orderId.trim().replace('#', '');
```

## Error Handling

### Common Error Messages
- **"Order ID and phone number are required"**: Missing required fields
- **"Invalid Order ID format"**: ID doesn't match expected patterns
- **"Order not found"**: No order matches the provided ID and phone number

### Validation Rules
- Order ID must be either 6 characters (shortened) or 24 characters (full)
- Phone number must match the one used when placing the order
- # symbol is automatically removed from input

## Testing

To test the order tracking system:
1. Create a test order
2. Try tracking with the shortened ID
3. Try tracking with the full ID
4. Try tracking with the # symbol included
5. Verify error handling with invalid inputs

## Security Considerations

- Order tracking is public (no authentication required)
- Orders are only accessible with matching phone number
- Product owners can only update orders containing their products
- Full order IDs are not displayed by default to reduce confusion 