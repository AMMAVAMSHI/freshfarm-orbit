import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as customerService from '../services/customerService';
import { formatCurrency, formatDate } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_COLORS = {
  PENDING: 'badge-pending', CONFIRMED: 'badge-verified', PROCESSING: 'badge-warning',
  SHIPPED: 'badge-verified', DELIVERED: 'badge-fresh', CANCELLED: 'badge-rejected',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService.getMyOrders({ size: 30 }).then(d => setOrders(d.content)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading orders..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>My Orders</h2>
      {orders.length === 0 ? (
        <div className="empty-state">
          <p>You haven't placed any orders yet.</p>
          <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: 12, display: 'inline-flex' }}>Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map(order => (
            <Link key={order.id} to={`/orders/${order.id}`} className="card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong>Order #{order.id}</strong>
                <p style={{ margin: '2px 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  {order.farmName} · {formatDate(order.createdAt)}
                </p>
              </div>
              <span className={`badge ${STATUS_COLORS[order.status] || 'badge-pending'}`}>{order.status}</span>
              <strong>{formatCurrency(order.totalAmount)}</strong>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
