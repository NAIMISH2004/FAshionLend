import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { FaStar, FaShoppingCart, FaHeart, FaComment } from 'react-icons/fa';
import { toast } from 'react-toastify';
import ReviewForm from './ReviewForm';

const ProductCard = ({ product, children }) => {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'Free Size');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || '');
  const [rentalDuration, setRentalDuration] = useState(1);
  const [showOptions, setShowOptions] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  
  // Carousel state
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef(null);

  // Check if product has multiple images
  const hasMultipleImages = product.images && product.images.length > 1;

  // Auto-play carousel on hover
  useEffect(() => {
    if (hasMultipleImages && isAutoPlaying) {
      autoPlayRef.current = setInterval(() => {
        setCurrentImageIndex((prevIndex) => 
          (prevIndex + 1) % product.images.length
        );
      }, 1500); // Change image every 1.5 seconds for faster carousel

      return () => {
        if (autoPlayRef.current) {
          clearInterval(autoPlayRef.current);
        }
      };
    }
  }, [hasMultipleImages, isAutoPlaying, product.images.length]);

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



  const handleAddToCart = async () => {
    if (!product.sizes || product.sizes.length === 0) {
      // If no size options, add directly
      const result = await addToCart(product, 1, 'Free Size', selectedColor, rentalDuration);
      if (result.success) {
        navigate('/cart');
      }
    } else {
      setShowOptions(true);
    }
  };

  const handleConfirmAddToCart = async () => {
    const result = await addToCart(product, 1, selectedSize, selectedColor, rentalDuration);
    if (result.success) {
      setShowOptions(false);
      navigate('/cart');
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

  const handleReviewClick = () => {
    if (!user) {
      toast.error('Please login to write a review');
      navigate('/login');
      return;
    }
    console.log('Opening review modal for product:', product._id);
    console.log('Current showReviewModal state:', showReviewModal);
    setShowReviewModal(true);
    console.log('After setShowReviewModal(true), state should be true');
  };

  const handleReviewSubmitted = (reviewData) => {
    console.log('Review submitted:', reviewData);
    setShowReviewModal(false);
    toast.success('Review submitted successfully!');
    // Optionally refresh the product data or update the UI
  };

  // Debug effect to monitor modal state
  useEffect(() => {
    console.log('showReviewModal state changed to:', showReviewModal);
  }, [showReviewModal]);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FaStar
          key={i}
          className={i <= rating ? 'text-warning' : 'text-muted'}
          size={14}
        />
      );
    }
    return stars;
  };

  return (
    <div className="card h-100 product-card">
      <div 
        className="position-relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Image Carousel */}
        <div className="product-image-container">
          <img
            src={product.images[currentImageIndex]}
            className="card-img-top"
            alt={`${product.name} - ${currentImageIndex + 1} of ${product.images.length}`}
          />
          
          {/* Image Indicators (Dots) - Only show if multiple images */}
          {hasMultipleImages && (
            <div className="position-absolute bottom-0 start-50 translate-middle-x mb-2">
              <div className="d-flex gap-1">
                {product.images.map((_, index) => (
                  <div
                    key={index}
                    className={`rounded-circle ${index === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'}`}
                    style={{ 
                      width: '8px',
                      height: '8px',
                      transition: 'all 0.3s ease'
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Wishlist Button */}
        <div className="position-absolute top-0 end-0 p-2">
          <button 
            className={`btn btn-sm rounded-circle ${isWishlisted(product._id) ? 'btn-danger' : 'btn-light'}`}
            onClick={handleWishlistToggle}
            disabled={wishlistLoading}
            title={isWishlisted(product._id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
            style={{ zIndex: 10 }}
          >
            {wishlistLoading ? (
              <div className="spinner-border spinner-border-sm" role="status"></div>
            ) : (
              <FaHeart size={16} />
            )}
          </button>
        </div>

        {/* Discount Badge */}
        {product.discount > 0 && (
          <div className="position-absolute top-0 start-0 p-2" style={{ zIndex: 10 }}>
            <span className="badge bg-danger">-{product.discount}%</span>
          </div>
        )}
      </div>

      <div className="card-body d-flex flex-column">
        <h6 className="card-title mb-2">{product.name}</h6>
        
        <div className="mb-2 d-flex justify-content-between align-items-center">
          <div>
            {renderStars(product.rating)}
            <small className="text-muted ms-1">({product.reviews?.length || 0})</small>
          </div>
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={handleReviewClick}
            title="Write a Review"
          >
            <FaComment size={14} />
          </button>
        </div>

        <div className="mb-3">
          <span className="h5 text-primary">₹{product.rentalPrice}</span>
          {product.originalPrice > product.rentalPrice && (
            <span className="text-muted text-decoration-line-through ms-2">
              ₹{product.originalPrice}
            </span>
          )}
          <span className="text-muted ms-2">/day</span>
        </div>

        <div className="mb-3">
          <small className="text-muted">
            {product.brand && `${product.brand} • `}
            {product.fabric && `${product.fabric} • `}
            {product.condition}
          </small>
        </div>

        <div className="mt-auto">
          <div className="d-grid gap-2">
            {/* Render children if provided, otherwise default View Details link */}
            {typeof children !== 'undefined' ? children : (
              <Link to={`/products/${product._id}`} className="btn btn-outline-primary">
                View Details
              </Link>
            )}
            
            {isInCart(product._id, selectedSize, selectedColor) ? (
              <Link to="/cart" className="btn btn-success">
                View Cart
              </Link>
            ) : (
              <button
                className="btn btn-primary"
                onClick={handleAddToCart}
                disabled={!product.availability}
              >
                <FaShoppingCart className="me-2" />
                {product.availability ? 'Add to Cart' : 'Out of Stock'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Size and Rental Options Modal */}
      {showOptions && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Select Options</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowOptions(false)}
                ></button>
              </div>
              <div className="modal-body">
                {/* Size Selection */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="mb-3">
                    <label className="form-label">Size</label>
                    <div className="d-flex gap-2 flex-wrap">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          className={`btn btn-sm ${
                            selectedSize === size ? 'btn-primary' : 'btn-outline-primary'
                          }`}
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
                    <label className="form-label">Color</label>
                    <div className="d-flex gap-2 flex-wrap">
                      {product.colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className={`btn btn-sm ${
                            selectedColor === color ? 'btn-primary' : 'btn-outline-primary'
                          }`}
                          onClick={() => setSelectedColor(color)}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rental Duration */}
                <div className="mb-3">
                  <label className="form-label">Rental Duration (days)</label>
                  <select
                    className="form-select"
                    value={rentalDuration}
                    onChange={(e) => setRentalDuration(parseInt(e.target.value))}
                  >
                    {[...Array(7)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} {i === 0 ? 'day' : 'days'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Summary */}
                <div className="alert alert-info">
                  <strong>Total: ₹{product.rentalPrice * rentalDuration}</strong>
                  <br />
                  <small>₹{product.rentalPrice} × {rentalDuration} days</small>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowOptions(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirmAddToCart}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div 
          className="modal fade show d-block" 
          style={{ 
            backgroundColor: 'rgba(0,0,0,0.5)',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1050
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowReviewModal(false);
            }
          }}
        >
          {console.log('Rendering review modal')}
          <div className="modal-dialog modal-dialog-centered modal-lg" style={{ zIndex: 1055 }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Write a Review for {product.name}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowReviewModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <ReviewForm
                  productId={product._id}
                  onReviewSubmitted={handleReviewSubmitted}
                  onCancel={() => setShowReviewModal(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductCard; 