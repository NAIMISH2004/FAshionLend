# State Functionality Guide

## Overview
This guide explains the new state functionality that allows owners to assign states to their products and customers to browse products by state.

## Features Added

### 1. State Dropdown in Add Product Form
- **Location**: Admin/AddProduct.js
- **Functionality**: Owners must select a state when adding a product
- **States Available**: 30 Indian states and territories including:
  - Andhra Pradesh, Arunachal Pradesh, Assam, Bihar, Chhattisgarh
  - Goa, Gujarat, Haryana, Himachal Pradesh, Jharkhand
  - Karnataka, Kerala, Madhya Pradesh, Maharashtra, Manipur
  - Meghalaya, Mizoram, Nagaland, Odisha, Punjab
  - Rajasthan, Sikkim, Tamil Nadu, Telangana, Tripura
  - Uttar Pradesh, Uttarakhand, West Bengal, Delhi, Jammu & Kashmir

### 2. Database Storage
- **Model**: Product.js already has a `state` field
- **Validation**: State is now a required field for all products
- **Storage**: State information is stored in MongoDB

### 3. API Endpoints
- **GET /api/products/state/:state**: Get products by specific state
- **GET /api/products/categories**: Returns available states in the database
- **GET /api/products**: Supports state filtering via query parameter

### 4. Frontend Integration
- **Home Page**: State cards are now clickable and link to state-specific product pages
- **Products Page**: Supports both category and state filtering
- **URL Structure**: `/products/state/[state-name]`

## Implementation Details

### Backend Changes
1. **routes/products.js**: Added new route for state-based product filtering
2. **routes/admin.js**: Updated validation to require state field
3. **models/Product.js**: State field already exists in schema

### Frontend Changes
1. **client/src/pages/Admin/AddProduct.js**: 
   - Added states array
   - Replaced text input with dropdown
   - Updated validation
2. **client/src/pages/Home.js**: Made state cards clickable
3. **client/src/pages/Products.js**: Added state parameter handling
4. **client/src/contexts/ProductContext.js**: Added getProductsByState function
5. **client/src/App.js**: Added route for state-specific products

## Usage

### For Store Owners
1. Navigate to Admin Dashboard → Add Product
2. Fill in all required fields including the new "State" dropdown
3. Select the appropriate state for your product
4. Save the product

### For Customers
1. Visit the home page
2. Click on any state card in the "Traditional Threads" section
3. Browse products specific to that state
4. Use filters and sorting as usual

## Testing
Run the test script to verify functionality:
```bash
node test-state-functionality.js
```

## Database Queries
To find products by state:
```javascript
// MongoDB query
db.products.find({ state: "Uttar Pradesh", availability: true })

// API call
GET /api/products/state/Uttar%20Pradesh
```

## Benefits
1. **Regional Organization**: Products are organized by state
2. **Cultural Relevance**: Customers can find traditional wear from specific regions
3. **Better Search**: Enhanced filtering capabilities
4. **User Experience**: Intuitive navigation through state-based browsing

## Future Enhancements
- Add region-specific pricing
- Implement state-based recommendations
- Add cultural context for each state
- Create state-specific collections 