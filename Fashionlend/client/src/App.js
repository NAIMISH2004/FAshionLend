import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AdminLayout from './components/layout/AdminLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import TrackOrder from './pages/TrackOrder';
import Support from './pages/Support';
import NotFound from './pages/NotFound';
import TestReviewModal from './pages/TestReviewModal';
import SimpleReviewTest from './pages/SimpleReviewTest';
import ImageTest from './pages/ImageTest';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminProducts from './pages/Admin/Products';
import AddProduct from './pages/Admin/AddProduct';
import Categories from './pages/Admin/Categories';

// Owner Pages
import OwnerDashboard from './pages/OwnerDashboard';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading...</p>
        </div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

// Customer Route Component - Only for regular users, not owners
const CustomerRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading...</p>
        </div>
      </div>
    );
  }
  
  // Check if user is owner (not admin)
  const isOwner = user && user.role === 'owner' && !user.isAdmin;
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (isOwner) {
    return <Navigate to="/owner-dashboard" />;
  }
  
  return children;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading...</p>
        </div>
      </div>
    );
  }
  
  return user && (user.isAdmin || user.role === 'owner') ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/add" element={<AddProduct />} />
          <Route path="categories" element={<Categories />} />
          <Route path="orders" element={<div className="container py-5"><h2>Orders Management (Coming Soon)</h2></div>} />
          <Route path="users" element={<div className="container py-5"><h2>Users Management (Coming Soon)</h2></div>} />
          <Route path="analytics" element={<div className="container py-5"><h2>Analytics (Coming Soon)</h2></div>} />
          <Route path="settings" element={<div className="container py-5"><h2>Settings (Coming Soon)</h2></div>} />
        </Route>

        {/* Public Routes */}
        <Route path="*" element={
          <>
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/category/:category" element={<Products />} />
                <Route path="/products/state/:state" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/cart" element={
                  <CustomerRoute>
                    <Cart />
                  </CustomerRoute>
                } />
                <Route path="/checkout" element={
                  <CustomerRoute>
                    <Checkout />
                  </CustomerRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <CustomerRoute>
                    <Orders />
                  </CustomerRoute>
                } />
                <Route path="/owner-dashboard" element={
                  <ProtectedRoute>
                    <OwnerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/orders/:id" element={
                  <CustomerRoute>
                    <OrderDetail />
                  </CustomerRoute>
                } />
                <Route path="/track-order" element={<TrackOrder />} />
                <Route path="/support" element={<Support />} />
                <Route path="/test-review-modal" element={<TestReviewModal />} />
                <Route path="/simple-review-test" element={<SimpleReviewTest />} />
                <Route path="/image-test" element={<ImageTest />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </>
        } />
      </Routes>
    </div>
  );
}

export default App; 