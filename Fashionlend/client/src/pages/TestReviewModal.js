import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ReviewForm from '../components/ReviewForm';
import { FaComment } from 'react-icons/fa';

const TestReviewModal = () => {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [testProduct] = useState({
    _id: 'test-product-id',
    name: 'Test Product'
  });

  const handleReviewClick = () => {
    if (!user) {
      alert('Please login to write a review');
      return;
    }
    console.log('Opening test review modal');
    setShowModal(true);
  };

  const handleReviewSubmitted = (reviewData) => {
    console.log('Test review submitted:', reviewData);
    setShowModal(false);
    alert('Review submitted successfully!');
  };

  return (
    <div className="container py-5">
      <h1>Test Review Modal</h1>
      <p>This page is for testing the review modal functionality.</p>
      
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">{testProduct.name}</h5>
          <p className="card-text">This is a test product for testing the review modal.</p>
          <button
            className="btn btn-outline-secondary"
            onClick={handleReviewClick}
          >
            <FaComment className="me-2" />
            Test Review Button
          </button>
        </div>
      </div>

      {/* Test Modal */}
      {showModal && (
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
              setShowModal(false);
            }
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" style={{ zIndex: 1055 }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Test Review Modal for {testProduct.name}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <ReviewForm
                  productId={testProduct._id}
                  onReviewSubmitted={handleReviewSubmitted}
                  onCancel={() => setShowModal(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4">
        <h3>Debug Information:</h3>
        <p><strong>User logged in:</strong> {user ? 'Yes' : 'No'}</p>
        <p><strong>Modal state:</strong> {showModal ? 'Open' : 'Closed'}</p>
        <p><strong>Test product ID:</strong> {testProduct._id}</p>
      </div>
    </div>
  );
};

export default TestReviewModal; 