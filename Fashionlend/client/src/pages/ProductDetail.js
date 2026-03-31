import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';
import { FaShoppingCart, FaHeart, FaStar, FaComment } from 'react-icons/fa';
import { toast } from 'react-toastify';
import ReviewForm from '../components/ReviewForm';
import ReviewList from '../components/ReviewList';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const { user } = useAuth();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [rentalDuration, setRentalDuration] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [userReview, setUserReview] = useState(null);

  // Carousel state
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const autoPlayRef = useRef(null);

  // Check if product has multiple images
  const hasMultipleImages = product?.images && product.images.length > 1;

  // Auto-play carousel on hover
  useEffect(() => {
    if (hasMultipleImages && isAutoPlaying) {
      autoPlayRef.current = setInterval(() => {
        setCurrentImageIndex((prevIndex) => 
          (prevIndex + 1) % product.images.length
        );
      }, 2000); // Change image every 2 seconds for faster carousel

      return () => {
        if (autoPlayRef.current) {
          clearInterval(autoPlayRef.current);
        }
      };
    }
  }, [hasMultipleImages, isAutoPlaying, product?.images?.length]);

  // Start carousel on hover, revert to first image on leave
  const handleMouseEnter = () => {
    if (hasMultipleImages) {
      setIsAutoPlaying(true);
    }
  };

  const handleMouseLeave = () => {
    if (hasMultipleImages) {
      setIsAutoPlaying(false);
      setCurrentImageIndex(0); // Revert to first image
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    }
  };



  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`/api/products/${id}`);
      setProduct(res.data);
      // Set default selections
      if (res.data.sizes && res.data.sizes.length > 0) {
        setSelectedSize(res.data.sizes[0]);
      }
      if (res.data.colors && res.data.colors.length > 0) {
        setSelectedColor(res.data.colors[0]);
      }
    } catch (err) {
      setError(
        err.response?.status === 404
          ? 'Product not found.'
          : 'Failed to load product.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (!product || product.stock <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    setAddingToCart(true);
    try {
      const result = await addToCart(product, quantity, selectedSize, selectedColor, rentalDuration);
      if (result.success) {
        toast.success('Item added to cart successfully!');
        navigate('/cart');
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      toast.error('Failed to add item to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.error('Please login to add items to wishlist');
      navigate('/login');
      return;
    }

    setWishlistLoading(true);
    try {
      await toggleWishlist(product._id);
    } catch (error) {
      console.error('Wishlist toggle error:', error);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };

  const handleRentalDurationChange = (newDuration) => {
    if (newDuration >= 1) {
      setRentalDuration(newDuration);
    }
  };

  const calculateTotalPrice = () => {
    if (!product) return 0;
    return product.rentalPrice * quantity * rentalDuration;
  };

  const handleReviewUpdate = () => {
    // Refresh product data to update rating
    fetchProduct();
    // Refresh reviews
    fetchReviews();
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/products/${id}/reviews`);
      const data = await response.json();
      setReviews(data.reviews || []);
      
      // Check if current user has already reviewed
      if (user && data.reviews) {
        const existingReview = data.reviews.find(review => review.user._id === user._id);
        setUserReview(existingReview || null);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status"></div>
        <p>Loading product...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5 text-center">
        <p className="text-danger">{error}</p>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="container py-5 product-detail">
      <div className="row">
        <div className="col-md-6">
          <div 
            className="position-relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {product.images && product.images.length > 0 ? (
              <div className="product-image-container" style={{ height: '400px', borderRadius: '8px' }}>
                <img
                  src={product.images[currentImageIndex]}
                  alt={`${product.name} - ${currentImageIndex + 1} of ${product.images.length}`}
                  className="img-fluid"
                />
                
                {/* Image Indicators (Dots) - Only show if multiple images */}
                {hasMultipleImages && (
                  <div className="position-absolute bottom-0 start-50 translate-middle-x mb-3">
                    <div className="d-flex gap-2">
                      {product.images.map((_, index) => (
                        <div
                          key={index}
                          className={`rounded-circle ${index === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'}`}
                          style={{ 
                            width: '12px',
                            height: '12px',
                            transition: 'all 0.3s ease'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-light d-flex align-items-center justify-content-center" style={{height: 400, borderRadius: '8px'}}>
                <span>No Image</span>
              </div>
            )}
          </div>


        </div>
        <div className="col-md-6">
          <h2>{product.name}</h2>
          <p className="text-muted mb-1">Category: {product.category}</p>
          {product.brand && <p className="mb-1">Brand: {product.brand}</p>}
          <p className="mb-1">Condition: {product.condition}</p>
          <p className="mb-1">Stock: {product.stock > 0 ? product.stock : 'Out of stock'}</p>
          
          {/* Rating */}
          <div className="mb-2">
            <div className="d-flex align-items-center">
              <button
                className="btn btn-link p-0 text-decoration-none"
                onClick={() => {
                  if (!user) {
                    toast.error('Please login to write a review');
                    navigate('/login');
                    return;
                  }
                  setShowReviewForm(true);
                }}
                style={{ cursor: 'pointer' }}
              >
                <FaStar className="text-warning me-1" />
                <span>{product.rating || 0}/5</span>
                <span className="text-muted ms-2">({product.reviews?.length || 0} reviews)</span>
              </button>
            </div>
          </div>

          <h4 className="my-3">
            ₹{product.rentalPrice}
            {product.originalPrice && product.originalPrice > product.rentalPrice && (
              <span className="text-muted ms-2" style={{ textDecoration: 'line-through', fontSize: '1rem' }}>
                ₹{product.originalPrice}
              </span>
            )}
            {product.discount > 0 && (
              <span className="badge bg-success ms-2">{product.discount}% OFF</span>
            )}
          </h4>
          
          <p>{product.description}</p>

          {/* Size Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-3">
              <label className="form-label"><strong>Size:</strong></label>
              <div className="d-flex gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`btn btn-outline-secondary ${selectedSize === size ? 'active' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selection */}
          {product.colors && product.colors.length > 0 && (
            <div className="mb-3">
              <label className="form-label"><strong>Color:</strong></label>
              <div className="d-flex gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`btn btn-outline-secondary ${selectedColor === color ? 'active' : ''}`}
                    onClick={() => setSelectedColor(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selection */}
          <div className="mb-3">
            <label className="form-label"><strong>Quantity:</strong></label>
            <div className="input-group" style={{ width: '150px' }}>
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 1}
              >
                -
              </button>
              <input
                type="number"
                className="form-control text-center"
                value={quantity}
                onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
                min="1"
                max={product.stock}
              />
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>
          </div>

          {/* Rental Duration */}
          <div className="mb-3">
            <label className="form-label"><strong>Rental Duration (days):</strong></label>
            <input
              type="number"
              className="form-control"
              style={{ width: '150px' }}
              value={rentalDuration}
              onChange={(e) => handleRentalDurationChange(parseInt(e.target.value))}
              min="1"
            />
          </div>

          {/* Total Price */}
          <div className="mb-3 p-3 bg-light rounded">
            <h5>Total Price: ₹{calculateTotalPrice()}</h5>
            <small className="text-muted">
              (₹{product.rentalPrice} × {quantity} × {rentalDuration} days)
            </small>
          </div>

          {/* Add to Cart and Wishlist Buttons */}
          <div className="d-grid gap-2">
            <div className="row">
              <div className="col-9">
                <button
                  className="btn btn-primary btn-lg w-100"
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0 || addingToCart}
                >
                  {addingToCart ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                      Adding to Cart...
                    </>
                  ) : product.stock > 0 ? (
                    <>
                      <FaShoppingCart className="me-2" />
                      Add to Cart
                    </>
                  ) : (
                    'Out of Stock'
                  )}
                </button>
              </div>
              <div className="col-3">
                <button
                  className={`btn btn-lg w-100 ${isWishlisted(product._id) ? 'btn-danger' : 'btn-outline-danger'}`}
                  onClick={handleWishlistToggle}
                  disabled={wishlistLoading}
                  title={isWishlisted(product._id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                  {wishlistLoading ? (
                    <div className="spinner-border spinner-border-sm" role="status"></div>
                  ) : (
                    <FaHeart />
                  )}
                </button>
              </div>
            </div>
            
            {isInCart(product._id, selectedSize, selectedColor) && (
              <div className="alert alert-info">
                <FaShoppingCart className="me-2" />
                This item is already in your cart!
              </div>
            )}
          </div>

          {/* Product Details */}
          {product.occasion && product.occasion.length > 0 && (
            <div className="mt-3">
              <strong>Occasion:</strong> {product.occasion.join(', ')}
            </div>
          )}
          
          {product.fabric && (
            <div className="mt-2">
              <strong>Fabric:</strong> {product.fabric}
            </div>
          )}
        </div>
      </div>

      {/* Review Form Modal - Only show when triggered */}
      {showReviewForm && (
        <div 
          className="modal fade show d-block" 
          style={{ 
            backgroundColor: 'rgba(0,0,0,0.5)',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 9999
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowReviewForm(false);
            }
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" style={{ zIndex: 10000 }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Write a Review for {product.name}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowReviewForm(false)}
                ></button>
              </div>
              <div className="modal-body">
                <ReviewForm
                  productId={product._id}
                  onReviewSubmitted={(reviewData) => {
                    console.log('Review submitted:', reviewData);
                    setShowReviewForm(false);
                    fetchReviews();
                    handleReviewUpdate();
                  }}
                  onCancel={() => setShowReviewForm(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reviews Section */}
      <div className="mt-5">
        <h4>Customer Reviews</h4>
        <ReviewList productId={product._id} onReviewUpdate={handleReviewUpdate} />
      </div>
    </div>
  );
};

export default ProductDetail; 