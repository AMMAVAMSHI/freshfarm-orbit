import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import ProductDetails from './pages/ProductDetails';
import NearbyFarmers from './pages/NearbyFarmers';
import FarmerProfilePage from './pages/FarmerProfile';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import Wishlist from './pages/Wishlist';
import Chat from './pages/Chat';
import Notifications from './pages/Notifications';
import ProductGroup from './pages/ProductGroup';
import PriceCompare from './pages/PriceCompare';
import AIChat from './pages/AIChat';
import CustomerDashboard from './pages/CustomerDashboard';

import AdminDashboard from './admin/AdminDashboard';
import FarmerVerification from './admin/FarmerVerification';
import UserManagement from './admin/UserManagement';
import ProductManagement from './admin/ProductManagement';
import AdminReports from './admin/AdminReports';

import FarmerDashboard from './farmer/FarmerDashboard';
import FarmerProfileEdit from './farmer/FarmerProfileEdit';
import MyProducts from './farmer/MyProducts';
import AddProduct from './farmer/AddProduct';
import EditProduct from './farmer/EditProduct';
import FarmerOrders from './farmer/FarmerOrders';
import FarmerChat from './farmer/FarmerChat';

import AdminLayout from './admin/AdminLayout';
import FarmerLayout from './farmer/FarmerLayout';

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <Navbar />
      <main style={{ flex: 1 }}>
      <ErrorBoundary>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/marketplace/group/:groupKey" element={<ProductGroup />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/nearby-farmers" element={<NearbyFarmers />} />
        <Route path="/farmers/:id" element={<FarmerProfilePage />} />
        <Route path="/ai-assistant" element={<AIChat />} />

        {/* Customer */}
        <Route path="/cart" element={<ProtectedRoute roles={['CUSTOMER']}><Cart /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute roles={['CUSTOMER']}><Checkout /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute roles={['CUSTOMER']}><Orders /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute roles={['CUSTOMER']}><OrderDetails /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute roles={['CUSTOMER']}><Wishlist /></ProtectedRoute>} />
        <Route path="/price-compare" element={<ProtectedRoute roles={['CUSTOMER']}><PriceCompare /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute roles={['CUSTOMER']}><Chat /></ProtectedRoute>} />
        <Route path="/messages" element={<Navigate to="/chat" replace />} />
        <Route path="/notifications" element={<ProtectedRoute roles={['CUSTOMER', 'FARMER', 'ADMIN']}><Notifications /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute roles={['CUSTOMER']}><CustomerDashboard /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="verification" element={<FarmerVerification />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>

        {/* Farmer */}
        <Route path="/farmer" element={<ProtectedRoute roles={['FARMER']}><FarmerLayout /></ProtectedRoute>}>
          <Route index element={<FarmerDashboard />} />
          <Route path="profile" element={<FarmerProfileEdit />} />
          <Route path="products" element={<MyProducts />} />
          <Route path="products/add" element={<AddProduct />} />
          <Route path="products/:id/edit" element={<EditProduct />} />
          <Route path="orders" element={<FarmerOrders />} />
          <Route path="chat" element={<FarmerChat />} />
          <Route path="messages" element={<Navigate to="/farmer/chat" replace />} />
        </Route>

        <Route path="*" element={<Home />} />
      </Routes>
      </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
