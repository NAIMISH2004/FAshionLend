const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// Helper function to get or create user's wishlist
const getUserWishlist = async (userId) => {
  try {
    let wishlist = await Wishlist.findOne({ user: userId });
    
    if (!wishlist) {
      wishlist = new Wishlist({
        user: userId,
        products: []
      });
      await wishlist.save();
    }
    
    return wishlist;
  } catch (error) {
    console.error('getUserWishlist error:', error);
    throw error;
  }
};

// @route   GET /api/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    console.log(`Getting wishlist for user ${userId}`);
    
    const wishlist = await getUserWishlist(userId);
    console.log(`Found wishlist with ${wishlist.products.length} products`);
    
    // Populate product details
    await wishlist.populate({
      path: 'products.product',
      select: 'name images rentalPrice originalPrice category brand condition stock rating'
    });
    
    console.log(`Populated wishlist products:`, wishlist.products.length);
    
    res.json({
      wishlist: wishlist.products,
      count: wishlist.getCount()
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/wishlist/add/:productId
// @desc    Add product to wishlist
// @access  Private
router.post('/add/:productId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;
    
    console.log(`Adding product ${productId} to wishlist for user ${userId}`);
    
    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      console.log(`Product ${productId} not found`);
      return res.status(404).json({ message: 'Product not found' });
    }
    
    const wishlist = await getUserWishlist(userId);
    console.log(`Current wishlist count: ${wishlist.getCount()}`);
    
    // Check if product is already in wishlist
    if (wishlist.hasProduct(productId)) {
      console.log(`Product ${productId} already in wishlist`);
      return res.status(400).json({ message: 'Product is already in your wishlist' });
    }
    
    // Add product to wishlist
    wishlist.addProduct(productId);
    await wishlist.save();
    console.log(`Product ${productId} added to wishlist. New count: ${wishlist.getCount()}`);
    
    // Populate ALL products in the wishlist (not just the added one)
    await wishlist.populate({
      path: 'products.product',
      select: 'name images rentalPrice originalPrice category brand condition stock rating'
    });
    
    const addedProduct = wishlist.products.find(
      item => item.product._id.toString() === productId
    );
    
    console.log(`Added product details:`, addedProduct);
    console.log(`Total wishlist products after adding:`, wishlist.products.length);
    
    res.json({
      message: 'Product added to wishlist',
      product: addedProduct,
      wishlist: wishlist.products, // Return the complete wishlist
      count: wishlist.getCount()
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/wishlist/remove/:productId
// @desc    Remove product from wishlist
// @access  Private
router.delete('/remove/:productId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;
    
    console.log(`Removing product ${productId} from wishlist for user ${userId}`);
    
    const wishlist = await getUserWishlist(userId);
    
    // Check if product is in wishlist
    if (!wishlist.hasProduct(productId)) {
      return res.status(404).json({ message: 'Product not found in wishlist' });
    }
    
    // Remove product from wishlist
    wishlist.removeProduct(productId);
    await wishlist.save();
    
    console.log(`Product ${productId} removed from wishlist. New count: ${wishlist.getCount()}`);
    
    // Populate all remaining products
    await wishlist.populate({
      path: 'products.product',
      select: 'name images rentalPrice originalPrice category brand condition stock rating'
    });
    
    console.log(`Total wishlist products after removal:`, wishlist.products.length);
    
    res.json({
      message: 'Product removed from wishlist',
      wishlist: wishlist.products, // Return the complete wishlist
      count: wishlist.getCount()
    });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/wishlist/check/:productId
// @desc    Check if product is in user's wishlist
// @access  Private
router.get('/check/:productId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;
    
    const wishlist = await Wishlist.findOne({ user: userId });
    
    if (!wishlist) {
      return res.json({ isWishlisted: false });
    }
    
    const isWishlisted = wishlist.hasProduct(productId);
    
    res.json({ isWishlisted });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/wishlist/count
// @desc    Get wishlist count
// @access  Private
router.get('/count', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const wishlist = await Wishlist.findOne({ user: userId });
    
    const count = wishlist ? wishlist.getCount() : 0;
    
    res.json({ count });
  } catch (error) {
    console.error('Get wishlist count error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/wishlist/clear
// @desc    Clear entire wishlist
// @access  Private
router.delete('/clear', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    console.log(`Clearing wishlist for user ${userId}`);
    
    const wishlist = await getUserWishlist(userId);
    
    wishlist.products = [];
    await wishlist.save();
    
    console.log('Wishlist cleared successfully');
    
    res.json({
      message: 'Wishlist cleared',
      wishlist: [], // Return empty wishlist
      count: 0
    });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 