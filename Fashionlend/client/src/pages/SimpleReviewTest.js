import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ReviewForm from '../components/ReviewForm';
import { FaComment, FaStar } from 'react-icons/fa';

const SimpleReviewTest = () => {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [testProduct] = useState({
    _id: 'test-product-123',
    name: 'Test Product for Review'
  });

  const handleReviewClick = () => {
    if (!user) {
      alert('Please login to write a review');
      return;
    }
    console.log('SimpleReviewTest: Opening review modal');
    setShowModal(true);
  };

  const handleReviewSubmitted = (reviewData) => {
    console.log('SimpleReviewTest: Review submitted:', reviewData);
    setShowModal(false);
    alert('Review submitted successfully!');
  };

  return (
    <div className="container py-5">
      <h1>Simple Review Test</h1>
      <p>This is a simplified test for the review modal functionality.</p>
      
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">{testProduct.name}</h5>
          <p className="card-text">This is a test product for testing the review modal.</p>
          
          <div className="mb-3">
            <FaStar className="text-warning me-1" />
            <span>0/5 (0 reviews)</span>
          </div>
          
          <button
            className="btn btn-primary"
            onClick={handleReviewClick}
          >
            <FaComment className="me-2" />
            Write the First Review
          </button>
        </div>
      </div>

      {/* Simple Modal */}
      {showModal && (
        <div 
          style={{ 
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div 
            style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '8px',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '80vh',
              overflow: 'auto',
              zIndex: 10000
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5>Write a Review for {testProduct.name}</h5>
              <button
                className="btn-close"
                onClick={() => setShowModal(false)}
              ></button>
            </div>
            
            <ReviewForm
              productId={testProduct._id}
              onReviewSubmitted={handleReviewSubmitted}
              onCancel={() => setShowModal(false)}
            />
          </div>
        </div>
      )}

      <div className="mt-4">
        <h3>Debug Information:</h3>
        <p><strong>User logged in:</strong> {user ? 'Yes' : 'No'}</p>
        <p><strong>Modal state:</strong> {showModal ? 'Open' : 'Closed'}</p>
        <p><strong>Test product ID:</strong> {testProduct._id}</p>
        <p><strong>User ID:</strong> {user?._id || 'Not logged in'}</p>
      </div>
    </div>
  );
};

export default SimpleReviewTest; 