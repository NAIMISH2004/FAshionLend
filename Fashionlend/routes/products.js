const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const router = express.Router();
const auth = require('../middleware/auth'); // Added auth middleware

// @route   GET /api/products/debug/all
// @desc    Get all products without filters (for debugging)
// @access  Public
router.get('/debug/all', async (req, res) => {
  try {
    const allProducts = await Product.find({});
    console.log(`Total products in database: ${allProducts.length}`);
    console.log('All products:', allProducts.map(p => ({ id: p._id, name: p.name, availability: p.availability })));
    
    res.json({
      totalProducts: allProducts.length,
      products: allProducts
    });
  } catch (error) {
    console.error('Debug get all products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/categories
// @desc    Get all categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    // Get categories from the Category model
    const categoryDocs = await Category.find({ isActive: true }).sort({ type: 1, sortOrder: 1, name: 1 });
    
    // Extract category names for backward compatibility
    const categories = categoryDocs.map(cat => cat.name);
    
    // Also get categories from existing products (for backward compatibility)
    const dbCategories = await Product.distinct('category');
    
    // Combine and remove duplicates
    const allCategories = [...new Set([...categories, ...dbCategories])].sort();
    
    const subCategories = await Product.distinct('subCategory');
    const states = await Product.distinct('state');
    const regions = await Product.distinct('region');
    const brands = await Product.distinct('brand');
    const occasions = await Product.distinct('occasion');

    res.json({
      categories: allCategories,
      categoryDetails: categoryDocs, // Include full category details
      subCategories,
      states,
      regions,
      brands,
      occasions
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/categories/:type
// @desc    Get categories by type (mens/womens/unisex/traditional)
// @access  Public
router.get('/categories/:type', async (req, res) => {
  try {
    const { type } = req.params;
    
    const categories = await Category.find({ 
      type: type, 
      isActive: true 
    }).sort({ sortOrder: 1, name: 1 });

    res.json({
      categories,
      type
    });
  } catch (error) {
    console.error('Get categories by type error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const products = await Product.find({ featured: true, availability: true })
      .limit(8)
      .populate('reviews.user', 'firstName lastName profileImage');

    res.json(products);
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/category/:category
// @desc    Get products by category
// @access  Public
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 12, sort } = req.query;

    const filter = { category, availability: true };

    // Build sort object
    let sortObj = { createdAt: -1 };
    if (sort) {
      switch (sort) {
        case 'price-low':
          sortObj = { rentalPrice: 1 };
          break;
        case 'price-high':
          sortObj = { rentalPrice: -1 };
          break;
        case 'rating':
          sortObj = { rating: -1 };
          break;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('reviews.user', 'firstName lastName profileImage');

    const total = await Product.countDocuments(filter);

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalProducts: total,
        hasNext: skip + products.length < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get category products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/state/:state
// @desc    Get products by state
// @access  Public
router.get('/state/:state', async (req, res) => {
  try {
    const { state } = req.params;
    const { page = 1, limit = 12, sort } = req.query;

    const filter = { state, availability: true };

    // Build sort object
    let sortObj = { createdAt: -1 };
    if (sort) {
      switch (sort) {
        case 'price-low':
          sortObj = { rentalPrice: 1 };
          break;
        case 'price-high':
          sortObj = { rentalPrice: -1 };
          break;
        case 'rating':
          sortObj = { rating: -1 };
          break;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('reviews.user', 'firstName lastName profileImage');

    const total = await Product.countDocuments(filter);

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalProducts: total,
        hasNext: skip + products.length < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get state products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products
// @desc    Get all products with filtering and pagination
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      category,
      subCategory,
      minPrice,
      maxPrice,
      size,
      color,
      occasion,
      state,
      region,
      brand,
      condition,
      featured,
      search,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    // Build filter object
    const filter = { availability: true };

    if (category) filter.category = category;
    if (subCategory) filter.subCategory = subCategory;
    if (size) filter.sizes = { $in: [size] };
    if (color) filter.colors = { $in: [color] };
    if (occasion) filter.occasion = { $in: [occasion] };
    if (state) filter.state = state;
    if (region) filter.region = region;
    if (brand) filter.brand = brand;
    if (condition) filter.condition = condition;
    if (featured) filter.featured = featured === 'true';

    // Price range filter
    if (minPrice || maxPrice) {
      filter.rentalPrice = {};
      if (minPrice) filter.rentalPrice.$gte = parseFloat(minPrice);
      if (maxPrice) filter.rentalPrice.$lte = parseFloat(maxPrice);
    }

    // Search filter
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    let sortObj = { createdAt: -1 };
    if (sort) {
      switch (sort) {
        case 'price-low':
          sortObj = { rentalPrice: 1 };
          break;
        case 'price-high':
          sortObj = { rentalPrice: -1 };
          break;
        case 'rating':
          sortObj = { rating: -1 };
          break;
        case 'newest':
          sortObj = { createdAt: -1 };
          break;
        case 'oldest':
          sortObj = { createdAt: 1 };
          break;
      }
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    console.log('Products filter:', JSON.stringify(filter, null, 2));
    console.log('Products sort:', JSON.stringify(sortObj, null, 2));

    const products = await Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('reviews.user', 'firstName lastName profileImage');

    const total = await Product.countDocuments(filter);

    console.log(`Found ${products.length} products out of ${total} total products`);

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalProducts: total,
        hasNext: skip + products.length < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/owner
// @desc    Get products owned by the authenticated user
// @access  Private (Owner only)
router.get('/owner', auth, async (req, res) => {
  try {
    // Check if user is owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    const ownerId = req.user._id;
    const products = await Product.find({ owner: ownerId }).sort({ createdAt: -1 });

    res.json({
      products,
      total: products.length
    });
  } catch (error) {
    console.error('Get owner products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('reviews.user', 'firstName lastName profileImage');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});



// @route   POST /api/products
// @desc    Add a new product (Owner only)
// @access  Private (Owner only)
router.post('/', auth, async (req, res) => {
  try {
    // Check if user is owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    const productData = {
      ...req.body,
      owner: req.user._id,
      availability: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Validate required fields
    if (!productData.name || !productData.category || !productData.description || 
        !productData.rentalPrice || !productData.originalPrice || !productData.state) {
      return res.status(400).json({ 
        message: 'Missing required fields: name, category, description, rentalPrice, originalPrice, and state are required' 
      });
    }

    const product = new Product(productData);
    await product.save();

    res.status(201).json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: validationErrors 
      });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product (Owner only)
// @access  Private (Owner only)
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if user is owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    const { id } = req.params;
    const updateData = {
      ...req.body,
      updatedAt: new Date()
    };

    // Find product and check ownership
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.owner.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'You can only update your own products' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product (Owner only)
// @access  Private (Owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    const { id } = req.params;

    // Find product and check ownership
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.owner.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'You can only delete your own products' });
    }

    await Product.findByIdAndDelete(id);

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== REVIEW ROUTES ====================

// @route   POST /api/products/:id/reviews
// @desc    Add a review to a product
// @access  Private
router.post('/:id/reviews', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment, images } = req.body;
    const userId = req.user._id;

    // Validate required fields
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating is required and must be between 1 and 5' });
    }

    // Find the product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user has already reviewed this product
    const existingReview = product.reviews.find(review => 
      review.user.toString() === userId.toString()
    );

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    // Check if user has purchased this product (optional validation)
    // You can add this validation if you want only customers who have rented the product to review

    // Create new review
    const newReview = {
      user: userId,
      rating: parseInt(rating),
      comment: comment || '',
      images: images || [],
      date: new Date()
    };

    // Add review to product
    product.reviews.push(newReview);
    
    // Calculate new average rating
    product.calculateAverageRating();
    
    await product.save();

    // Populate user info for response
    await product.populate('reviews.user', 'firstName lastName profileImage');

    res.status(201).json({
      message: 'Review added successfully',
      review: newReview,
      averageRating: product.rating
    });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/:id/reviews
// @desc    Get reviews for a product
// @access  Public
router.get('/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, sort = 'date' } = req.query;

    const product = await Product.findById(id)
      .populate('reviews.user', 'firstName lastName profileImage')
      .select('reviews rating');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Sort reviews
    let sortedReviews = [...product.reviews];
    switch (sort) {
      case 'rating-high':
        sortedReviews.sort((a, b) => b.rating - a.rating);
        break;
      case 'rating-low':
        sortedReviews.sort((a, b) => a.rating - b.rating);
        break;
      case 'date':
      default:
        sortedReviews.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginatedReviews = sortedReviews.slice(skip, skip + parseInt(limit));

    res.json({
      reviews: paginatedReviews,
      totalReviews: product.reviews.length,
      averageRating: product.rating,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(product.reviews.length / parseInt(limit)),
        hasNext: skip + parseInt(limit) < product.reviews.length,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Error getting reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/products/:id/reviews/:reviewId
// @desc    Update a review
// @access  Private
router.put('/:id/reviews/:reviewId', auth, async (req, res) => {
  try {
    const { id, reviewId } = req.params;
    const { rating, comment, images } = req.body;
    const userId = req.user._id;

    // Validate required fields
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating is required and must be between 1 and 5' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Find the review
    const review = product.reviews.id(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review
    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'You can only update your own reviews' });
    }

    // Update review
    review.rating = parseInt(rating);
    review.comment = comment || '';
    review.images = images || [];
    review.date = new Date();

    // Recalculate average rating
    product.calculateAverageRating();
    await product.save();

    await product.populate('reviews.user', 'firstName lastName profileImage');

    res.json({
      message: 'Review updated successfully',
      review: review,
      averageRating: product.rating
    });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/products/:id/reviews/:reviewId
// @desc    Delete a review
// @access  Private
router.delete('/:id/reviews/:reviewId', auth, async (req, res) => {
  try {
    const { id, reviewId } = req.params;
    const userId = req.user._id;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Find the review
    const review = product.reviews.id(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review or is admin
    if (review.user.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own reviews' });
    }

    // Remove review
    product.reviews.pull(reviewId);
    
    // Recalculate average rating
    product.calculateAverageRating();
    await product.save();

    res.json({
      message: 'Review deleted successfully',
      averageRating: product.rating
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/products/:id/reviews/:reviewId/helpful
// @desc    Mark a review as helpful
// @access  Private
router.post('/:id/reviews/:reviewId/helpful', auth, async (req, res) => {
  try {
    const { id, reviewId } = req.params;
    const userId = req.user._id;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const review = product.reviews.id(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user already marked as helpful
    const alreadyHelpful = review.helpful.find(h => h.user.toString() === userId.toString());
    
    if (alreadyHelpful) {
      // Remove helpful mark
      review.helpful.pull({ user: userId });
    } else {
      // Add helpful mark
      review.helpful.push({ user: userId });
    }

    await product.save();

    res.json({
      message: alreadyHelpful ? 'Removed helpful mark' : 'Marked as helpful',
      helpfulCount: review.helpful.length,
      isHelpful: !alreadyHelpful
    });
  } catch (error) {
    console.error('Error marking review as helpful:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 