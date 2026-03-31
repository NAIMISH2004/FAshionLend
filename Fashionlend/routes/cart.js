const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper function to get or create user's cart
const getUserCart = async (userId) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }
    
    console.log('getUserCart: Attempting to find/update cart for user:', userId);
    
    // First, try to find existing cart
    let cart = await Cart.findOne({ user: userId });
    
    if (cart) {
      console.log('getUserCart: Found existing cart, cart ID:', cart._id);
      return cart;
    }
    
    // If no cart exists, create a new one
    console.log('getUserCart: No existing cart found, creating new cart...');
    
    // Clean up any invalid cart documents first
    try {
      const deleteResult1 = await Cart.deleteMany({ user: null });
      const deleteResult2 = await Cart.deleteMany({ userId: null });
      console.log('getUserCart: Cleaned up invalid cart documents (user: null:', deleteResult1.deletedCount, ', userId: null:', deleteResult2.deletedCount, ')');
    } catch (cleanupError) {
      console.log('getUserCart: Cleanup error (non-critical):', cleanupError.message);
    }
    
    // Create new cart
    cart = new Cart({
      user: userId,
      items: []
    });
    
    await cart.save();
    console.log('getUserCart: New cart created successfully, cart ID:', cart._id);
    return cart;
  } catch (error) {
    console.error('getUserCart error:', error);
    
    // If it's a duplicate key error, try to clean up and retry
    if (error.code === 11000 && error.message.includes('userId')) {
      console.log('getUserCart: Detected duplicate key error, attempting cleanup...');
      try {
        const deleteResult1 = await Cart.deleteMany({ user: null });
        const deleteResult2 = await Cart.deleteMany({ userId: null });
        console.log('getUserCart: Cleanup completed (user: null:', deleteResult1.deletedCount, ', userId: null:', deleteResult2.deletedCount, '), retrying cart creation...');
        
        // Retry creating the cart
        const cart = new Cart({
          user: userId,
          items: []
        });
        
        await cart.save();
        console.log('getUserCart: Cart created successfully after cleanup, cart ID:', cart._id);
        return cart;
      } catch (retryError) {
        console.error('getUserCart: Retry failed:', retryError);
        throw retryError;
      }
    }
    
    throw error;
  }
};

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    console.log('Cart route accessed for user:', req.user._id);
    
    const userId = req.user._id;
    console.log('Getting cart for user ID:', userId);
    
    const cart = await getUserCart(userId);
    console.log('Cart retrieved successfully, items count:', cart.items.length);
    
    console.log('Calculating totals...');
    const totals = cart.calculateTotals();
    console.log('Totals calculated:', totals);
    
    const response = {
      items: cart.items,
      totalItems: totals.totalItems,
      totalAmount: totals.totalAmount
    };
    
    console.log('Sending response:', response);
    res.json(response);
  } catch (error) {
    console.error('Get cart error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({ 
      message: 'Server error', 
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Private
router.post('/add', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Validate user ID
    if (!userId) {
      return res.status(401).json({ message: 'User ID not found' });
    }
    
    const { productId, quantity = 1, size, color, rentalDuration = 1 } = req.body;

    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Validate size is available
    if (product.sizes && product.sizes.length > 0 && !product.sizes.includes(size)) {
      return res.status(400).json({ message: 'Selected size is not available for this product' });
    }

    const cart = await getUserCart(userId);
    
    // Prepare item data
    const itemData = {
      productId,
      quantity,
      size,
      color,
      rentalDuration,
      rentalPrice: product.rentalPrice,
      productName: product.name,
      productImage: product.images[0] || 'https://via.placeholder.com/400x600?text=Product+Image'
    };

    // Add item to cart
    cart.addItem(itemData);
    await cart.save();

    const totals = cart.calculateTotals();

    res.json({
      message: 'Item added to cart',
      cart: cart.items,
      totalItems: totals.totalItems,
      totalAmount: totals.totalAmount
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// @route   PUT /api/cart/update/:productId
// @desc    Update cart item quantity and rental duration
// @access  Private
router.put('/update/:productId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;
    const { quantity, rentalDuration } = req.body;

    const cart = await getUserCart(userId);
    
    // Check if item exists in cart
    const itemExists = cart.items.some(item => item.product.toString() === productId);
    if (!itemExists) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    // Update item
    cart.updateItemQuantity(productId, quantity, rentalDuration);
    await cart.save();

    const totals = cart.calculateTotals();

    res.json({
      message: 'Cart updated',
      cart: cart.items,
      totalItems: totals.totalItems,
      totalAmount: totals.totalAmount
    });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/cart/remove/:productId
// @desc    Remove item from cart
// @access  Private
router.delete('/remove/:productId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    const cart = await getUserCart(userId);
    
    // Check if item exists in cart
    const itemExists = cart.items.some(item => item.product.toString() === productId);
    if (!itemExists) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    // Remove item
    cart.removeItem(productId);
    await cart.save();

    const totals = cart.calculateTotals();

    res.json({
      message: 'Item removed from cart',
      cart: cart.items,
      totalItems: totals.totalItems,
      totalAmount: totals.totalAmount
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/cart/clear
// @desc    Clear entire cart
// @access  Private
router.delete('/clear', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await getUserCart(userId);
    
    cart.clearCart();
    await cart.save();

    res.json({
      message: 'Cart cleared',
      cart: [],
      totalItems: 0,
      totalAmount: 0
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/cart/count
// @desc    Get cart item count
// @access  Private
router.get('/count', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await getUserCart(userId);
    const totals = cart.calculateTotals();
    
    res.json({
      count: totals.totalItems
    });
  } catch (error) {
    console.error('Get cart count error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/cart/cleanup
// @desc    Clean up invalid cart documents (Temporarily allowing all users for debugging)
// @access  Private
router.post('/cleanup', auth, async (req, res) => {
  try {
    console.log('Cleaning up invalid cart documents...');
    
    // Remove cart documents with null user or userId
    const deleteResult1 = await Cart.deleteMany({ user: null });
    const deleteResult2 = await Cart.deleteMany({ userId: null });
    const totalDeleted = deleteResult1.deletedCount + deleteResult2.deletedCount;
    
    console.log('Cleanup completed. Removed', totalDeleted, 'invalid cart documents (user: null:', deleteResult1.deletedCount, ', userId: null:', deleteResult2.deletedCount, ')');
    
    res.json({
      message: 'Cart cleanup completed',
      removedCount: totalDeleted
    });
  } catch (error) {
    console.error('Cart cleanup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 