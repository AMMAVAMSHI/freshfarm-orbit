import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as customerService from '../services/customerService';
import { getRecommended, getProductGroups } from '../services/productService';
import GroupCard from '../components/GroupCard';
import ErrorBoundary from '../components/ErrorBoundary';
import Icon from '../components/Icon';
import { getNearbyFarmers } from '../services/farmerService';
import DashboardCard from '../components/DashboardCard';
import ProductCard from '../components/ProductCard';
import FarmerCard from '../components/FarmerCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

export default function CustomerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [nearbyFarmers, setNearbyFarmers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [failed, setFailed] = useState(false);
  const counts = useNotify()?.counts || { notifications: 0, messages: 0 };
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { addItem } = useCart();
  const notify = useNotify();

  useEffect(() => {
    Promise.all([
      customerService.getCustomerDashboard(),
      getRecommended({ limit: 4 }).catch(() => []),
      getNearbyFarmers({ size: 3 }).catch(() => ({ content: [] })),
      getProductGroups().catch(() => []),
    ]).then(([d, r, f, g]) => {
      setGroups(Array.isArray(g) ? g : []);
      setDashboard(d && typeof d === 'object' ? d : null);
      setRecommended(Array.isArray(r) ? r : []);
      setNearbyFarmers(Array.isArray(f?.content) ? f.content : []);
    }).catch(() => setFailed(true)).finally(() => setLoading(false));
  }, []);

  const handleAddToCart = async (product) => {
    await addItem(product.id, product.minOrderQuantity || 1);
    notify.success('Added to cart');
  };

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;
  if (failed || !dashboard) return <div className="container" style={{ padding: 40 }}><div className="empty-state">Could not load your dashboard. Check that the backend is running and try again.</div></div>;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Welcome back, {user?.name?.split(' ')[0]}</h2>

      <div className="grid grid-4" style={{ margin: '24px 0' }}>
        <DashboardCard label="Total Orders" value={dashboard.totalOrders} icon="📦" />
        <DashboardCard label="Pending Orders" value={dashboard.pendingOrders} icon="⏳" />
        <DashboardCard label="Delivered Orders" value={dashboard.deliveredOrders} icon="✅" />
        <DashboardCard label="Cart Items" value={dashboard.cartItems} icon="🛒" />
      </div>

      <div className="grid grid-3" style={{ marginBottom: 8 }}>
        <Link to="/price-compare" className="card card-interactive" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--color-primary)', color: 'var(--color-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="scale" size={20} /></span>
          <span style={{ flex: 1 }}><strong style={{ display: 'block', color: 'var(--color-ink)' }}>Price compare (AI)</strong><span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Market vs farmer prices</span></span>
          <Icon name="arrowRight" size={18} />
        </Link>
        <Link to="/chat" className="card card-interactive" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--color-primary)', color: 'var(--color-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="message" size={20} /></span>
          <span style={{ flex: 1 }}><strong style={{ display: 'block', color: 'var(--color-ink)' }}>Chat with farmers</strong><span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{counts.messages > 0 ? `${counts.messages} unread message${counts.messages > 1 ? 's' : ''}` : 'Your conversations'}</span></span>
          <Icon name="arrowRight" size={18} />
        </Link>
        <Link to="/notifications" className="card card-interactive" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--color-primary)', color: 'var(--color-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="bell" size={20} /></span>
          <span style={{ flex: 1 }}><strong style={{ display: 'block', color: 'var(--color-ink)' }}>Notifications</strong><span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{counts.notifications > 0 ? `${counts.notifications} unread` : 'You are all caught up'}</span></span>
          <Icon name="arrowRight" size={18} />
        </Link>
      </div>

      <section style={{ marginTop: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div>
            <h3 style={{ marginBottom: 2 }}>All products</h3>
            <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>One card per product. Open one to compare every farmer selling it.</p>
          </div>
          <Link to="/marketplace" style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}>Open marketplace</Link>
        </div>
        <ErrorBoundary inline label="The product list">
          {groups.length === 0 ? <div className="empty-state">No products listed yet.</div> : (
            <div className="grid-cards" style={{ marginTop: 16 }}>{groups.map(g => <GroupCard key={g.groupKey} group={g} />)}</div>
          )}
        </ErrorBoundary>
      </section>

      <section style={{ marginTop: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Recommended for You</h3>
          <Link to="/marketplace" style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}>View all</Link>
        </div>
        <ErrorBoundary inline label="Recommendations">
          <div className="grid-cards">
            {recommended.map(p => <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} />)}
          </div>
        </ErrorBoundary>
      </section>

      <section style={{ marginTop: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Nearby Farmers</h3>
          <Link to="/nearby-farmers" style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}>View all</Link>
        </div>
        <ErrorBoundary inline label="Nearby farmers">
          <div className="grid-cards">
            {nearbyFarmers.map(f => <FarmerCard key={f.id} farmer={f} />)}
          </div>
        </ErrorBoundary>
      </section>
    </div>
  );
}
