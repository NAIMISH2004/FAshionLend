const axios = require('axios');

// Check product details
async function checkProduct() {
  try {
    console.log('Checking product details...');
    
    // Get products
    const productsResponse = await axios.get('http://localhost:5000/api/products');
    const product = productsResponse.data.products[0];
    
    if (!product) {
      console.log('No products found');
      return;
    }
    
    console.log('Product details:');
    console.log('ID:', product._id);
    console.log('Name:', product.name);
    console.log('Owner:', product.owner);
    console.log('Sizes:', product.sizes);
    console.log('Colors:', product.colors);
    console.log('Availability:', product.availability);
    console.log('Stock:', product.stock);
    
    // Check if product has owner
    if (!product.owner) {
      console.log('WARNING: Product does not have an owner!');
      console.log('This could be causing the cart add failure.');
    } else {
      console.log('Product has owner:', product.owner);
    }
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

checkProduct(); 