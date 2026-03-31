import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaEdit, FaSave, FaTimes, FaShoppingBag, FaHeart, FaCog, FaSync, FaExternalLinkAlt, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { wishlist, loading: wishlistLoading, removeFromWishlist, clearWishlist, refreshWishlist } = useWishlist();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || '',
    address: user?.address || {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'India'
    }
  });

  // Check if user is owner (not admin)
  const isOwner = user && user.role === 'owner' && !user.isAdmin;

  useEffect(() => {
    if (user && !isOwner) {
      fetchOrders();
    }
  }, [user, isOwner]);

  // Set active tab based on URL hash or query parameter
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');
    
    // For owners, only allow profile and settings tabs
    if (isOwner) {
      if (hash === 'settings' || tabParam === 'settings') {
        setActiveTab('settings');
      } else {
        setActiveTab('profile');
      }
      return;
    }
    
    // For regular users, allow all tabs
    if (hash === 'wishlist' || tabParam === 'wishlist') {
      setActiveTab('wishlist');
    } else if (hash === 'orders' || tabParam === 'orders') {
      setActiveTab('orders');
    } else if (hash === 'settings' || tabParam === 'settings') {
      setActiveTab('settings');
    } else {
      setActiveTab('profile');
    }
  }, [location.hash, location.search, isOwner]);

  const handleTabChange = (tab) => {
    // For owners, only allow profile and settings tabs
    if (isOwner && (tab === 'orders' || tab === 'wishlist')) {
      return;
    }
    
    setActiveTab(tab);
    // Update URL without causing a page reload
    const newUrl = tab === 'profile' ? '/profile' : `/profile#${tab}`;
    window.history.replaceState(null, '', newUrl);
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const response = await axios.get('/api/orders');
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateProfile(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('All fields are required');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await axios.put('/api/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      toast.success('Password updated successfully!');
      
      // Clear form
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error changing password:', error);
      const message = error.response?.data?.message || 'Failed to update password';
      toast.error(message);
    } finally {
      setPasswordLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'confirmed': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'paid': return 'success';
      case 'failed': return 'danger';
      case 'refunded': return 'info';
      default: return 'secondary';
    }
  };

  if (!user) {
    return (
      <div className="container py-5">
        <div className="alert alert-info">
          <h4>Please Login</h4>
          <p>You need to be logged in to view your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <div className="mb-3">
                <div className="profile-avatar">
                  <FaUser size={50} />
                </div>
              </div>
              <h5 className="card-title">{user.firstName} {user.lastName}</h5>
              <p className="text-muted">{user.email}</p>
              
              <div className="list-group list-group-flush">
                <button
                  className={`list-group-item list-group-item-action ${activeTab === 'profile' ? 'active' : ''}`}
                  onClick={() => handleTabChange('profile')}
                >
                  <FaUser className="me-2" />
                  Profile Information
                </button>
                {/* Hide My Orders tab for owners */}
                {!isOwner && (
                  <button
                    className={`list-group-item list-group-item-action ${activeTab === 'orders' ? 'active' : ''}`}
                    onClick={() => handleTabChange('orders')}
                  >
                    <FaShoppingBag className="me-2" />
                    My Orders
                  </button>
                )}
                {/* Hide Wishlist tab for owners */}
                {!isOwner && (
                  <button
                    className={`list-group-item list-group-item-action ${activeTab === 'wishlist' ? 'active' : ''}`}
                    onClick={() => handleTabChange('wishlist')}
                  >
                    <FaHeart className="me-2" />
                    Wishlist
                  </button>
                )}
                <button
                  className={`list-group-item list-group-item-action ${activeTab === 'settings' ? 'active' : ''}`}
                  onClick={() => handleTabChange('settings')}
                >
                  <FaCog className="me-2" />
                  Account Settings
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9">
          {/* Profile Information Tab */}
          {activeTab === 'profile' && (
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Profile Information</h5>
                {!isEditing ? (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setIsEditing(true)}
                  >
                    <FaEdit className="me-2" />
                    Edit Profile
                  </button>
                ) : (
                  <div>
                    <button
                      className="btn btn-success btn-sm me-2"
                      onClick={handleSubmit}
                      disabled={loading}
                    >
                      <FaSave className="me-2" />
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({
                          firstName: user.firstName,
                          lastName: user.lastName,
                          email: user.email,
                          phoneNumber: user.phoneNumber,
                          address: user.address || {
                            street: '',
                            city: '',
                            state: '',
                            zipCode: '',
                            country: 'India'
                          }
                        });
                      }}
                    >
                      <FaTimes className="me-2" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">First Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Last Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <h6 className="mt-4 mb-3">Address Information</h6>
                  <div className="row">
                    <div className="col-12 mb-3">
                      <label className="form-label">Street Address</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address.street"
                        value={formData.address.street}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">City</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address.city"
                        value={formData.address.city}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">State</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address.state"
                        value={formData.address.state}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">ZIP Code</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address.zipCode"
                        value={formData.address.zipCode}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Orders Tab - Only show for non-owners */}
          {activeTab === 'orders' && !isOwner && (
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">My Orders</h5>
                <div>
                  <Link to="/orders" className="btn btn-primary btn-sm me-2">
                    <FaExternalLinkAlt className="me-1" />
                    View All Orders
                  </Link>
                  <button 
                    className="btn btn-outline-secondary btn-sm"
                    onClick={fetchOrders}
                    disabled={ordersLoading}
                  >
                    <FaSync className={`me-1 ${ordersLoading ? 'fa-spin' : ''}`} />
                    Refresh
                  </button>
                </div>
              </div>
              <div className="card-body">
                {ordersLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading orders...</p>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Date</th>
                          <th>Items</th>
                          <th>Total</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order._id}>
                            <td>#{order._id.slice(-6)}</td>
                            <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                            <td>{order.items.length} items</td>
                            <td>₹{order.totalAmount}</td>
                            <td>
                              <div className="d-flex flex-column">
                                <span className={`badge bg-${getStatusColor(order.orderStatus)} mb-1`}>
                                  Order: {order.orderStatus}
                                </span>
                                <span className={`badge bg-${getPaymentStatusColor(order.paymentStatus)}`}>
                                  Payment: {order.paymentStatus}
                                </span>
                              </div>
                            </td>
                            <td>
                              <Link 
                                to={`/orders/${order._id}`} 
                                className="btn btn-sm btn-outline-primary"
                              >
                                View Details
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <FaShoppingBag size={50} className="text-muted mb-3" />
                    <h5>No Orders Yet</h5>
                    <p className="text-muted">You haven't placed any orders yet.</p>
                    <Link to="/products" className="btn btn-primary">Start Shopping</Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Wishlist Tab - Only show for non-owners */}
          {activeTab === 'wishlist' && !isOwner && (
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">My Wishlist</h5>
                <div className="d-flex gap-2">
                  <button 
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      console.log('Manually refreshing wishlist...');
                      refreshWishlist();
                    }}
                    disabled={wishlistLoading}
                  >
                    <FaSync className={`me-1 ${wishlistLoading ? 'fa-spin' : ''}`} />
                    Refresh
                  </button>
                  <Link to="/products" className="btn btn-outline-primary btn-sm">
                    Browse More Products
                  </Link>
                  {wishlist.length > 0 && (
                    <button 
                      className="btn btn-outline-danger btn-sm"
                      onClick={async () => {
                        if (window.confirm('Are you sure you want to clear your wishlist?')) {
                          await clearWishlist();
                        }
                      }}
                    >
                      <FaTrash className="me-1" />
                      Clear Wishlist
                    </button>
                  )}
                </div>
              </div>
              <div className="card-body">
                {/* Debug information */}
                <div className="mb-3 p-2 bg-light rounded">
                  <small className="text-muted">
                    Debug: Wishlist count: {wishlist.length} | Loading: {wishlistLoading ? 'Yes' : 'No'}
                  </small>
                </div>
                
                {wishlistLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading wishlist...</p>
                  </div>
                ) : wishlist.length > 0 ? (
                  <>
                    <div className="row">
                      {wishlist.map((item, index) => (
                        <div key={item.product._id} className="col-md-6 col-lg-4 mb-4">
                          <div className="card h-100">
                            <img
                              src={item.product.images?.[0] || 'https://via.placeholder.com/300x400?text=Product+Image'}
                              className="card-img-top"
                              alt={item.product.name}
                              style={{ height: '200px', objectFit: 'cover' }}
                            />
                            <div className="card-body d-flex flex-column">
                              <h6 className="card-title">{item.product.name}</h6>
                              <p className="text-muted mb-2">{item.product.category}</p>
                              <div className="mb-2">
                                <span className="fw-bold text-primary">₹{item.product.rentalPrice}</span>
                                {item.product.originalPrice && item.product.originalPrice > item.product.rentalPrice && (
                                  <span className="text-muted ms-2" style={{ textDecoration: 'line-through' }}>
                                    ₹{item.product.originalPrice}
                                  </span>
                                )}
                              </div>
                              <div className="mb-2">
                                <small className="text-muted">
                                  Added on {new Date(item.addedAt).toLocaleDateString()}
                                </small>
                              </div>
                              <div className="mt-auto">
                                <div className="d-grid gap-2">
                                  <Link 
                                    to={`/products/${item.product._id}`}
                                    className="btn btn-primary btn-sm"
                                  >
                                    View Details
                                  </Link>
                                  <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() => removeFromWishlist(item.product._id)}
                                  >
                                    <FaTrash className="me-1" />
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="text-center mt-4">
                      <Link to="/products" className="btn btn-primary">
                        Browse More Products
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-5">
                    <FaHeart size={50} className="text-muted mb-3" />
                    <h5>Your Wishlist is Empty</h5>
                    <p className="text-muted mb-4">Start adding items to your wishlist!</p>
                    <div className="d-flex gap-2 justify-content-center">
                      <Link to="/products" className="btn btn-primary">
                        Browse All Products
                      </Link>
                      <Link to="/products/category/lehenga" className="btn btn-outline-primary">
                        Bridal Collection
                      </Link>
                      <Link to="/products/category/sherwani" className="btn btn-outline-primary">
                        Groom Collection
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Account Settings</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6 mb-4">
                    <div className="card">
                      <div className="card-body">
                        <h6 className="card-title">Change Password</h6>
                        <form onSubmit={handlePasswordSubmit}>
                          <div className="mb-3">
                            <label className="form-label">Current Password</label>
                            <input 
                              type="password" 
                              className="form-control"
                              name="currentPassword"
                              value={passwordData.currentPassword}
                              onChange={handlePasswordChange}
                              required
                            />
                          </div>
                          <div className="mb-3">
                            <label className="form-label">New Password</label>
                            <input 
                              type="password" 
                              className="form-control"
                              name="newPassword"
                              value={passwordData.newPassword}
                              onChange={handlePasswordChange}
                              minLength="6"
                              required
                            />
                            <div className="form-text">Password must be at least 6 characters long</div>
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Confirm New Password</label>
                            <input 
                              type="password" 
                              className="form-control"
                              name="confirmPassword"
                              value={passwordData.confirmPassword}
                              onChange={handlePasswordChange}
                              required
                            />
                          </div>
                          <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={passwordLoading}
                          >
                            {passwordLoading ? 'Updating...' : 'Update Password'}
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6 mb-4">
                    <div className="card">
                      <div className="card-body">
                        <h6 className="card-title">Notification Preferences</h6>
                        <div className="form-check mb-2">
                          <input className="form-check-input" type="checkbox" id="emailNotif" defaultChecked />
                          <label className="form-check-label" htmlFor="emailNotif">
                            Email Notifications
                          </label>
                        </div>
                        <div className="form-check mb-2">
                          <input className="form-check-input" type="checkbox" id="smsNotif" />
                          <label className="form-check-label" htmlFor="smsNotif">
                            SMS Notifications
                          </label>
                        </div>
                        <div className="form-check mb-2">
                          <input className="form-check-input" type="checkbox" id="orderUpdates" defaultChecked />
                          <label className="form-check-label" htmlFor="orderUpdates">
                            Order Updates
                          </label>
                        </div>
                        <div className="form-check mb-3">
                          <input className="form-check-input" type="checkbox" id="promotions" />
                          <label className="form-check-label" htmlFor="promotions">
                            Promotional Offers
                          </label>
                        </div>
                        <button className="btn btn-primary">Save Preferences</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-body">
                    <h6 className="card-title text-danger">Danger Zone</h6>
                    <p className="text-muted">Once you delete your account, there is no going back. Please be certain.</p>
                    <button className="btn btn-danger">Delete Account</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile; 