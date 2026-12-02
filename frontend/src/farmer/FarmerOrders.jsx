import React, { useEffect, useState } from 'react';
import * as farmerService from '../services/farmerService';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/format';
import { useNotify } from '../context/NotificationContext';

const STATUS_FLOW = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
const STATUS_COLORS = {
  PENDING: 'badge-pending', CONFIRMED: 'badge-verified', PROCESSING: 'badge-warning',
  SHIPPED: 'badge-verified', DELIVERED: 'badge-fresh', CANCELLED: 'badge-rejected',
};

export default function FarmerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const notify = useNotify();

  const load = () => {
    setLoading(true);
    farmerService.getMyFarmerOrders({ status: filter || undefined, size: 40 })
      .then(d => setOrders(d.content))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const nextStatus = (status) => {
    const idx = STATUS_FLOW.indexOf(status);
    return idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
  };

  const advance = async (order) => {
    const next = nextStatus(order.status);
    if (!next) return;
    await farmerService.updateOrderStatus(order.id, next);
    notify.success(`Order #${order.id} marked as ${next}`);
    load();
  };

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Orders</h2>

      <div style={{ display: 'flex', gap: 8, margin: '16px 0' }}>
        {['', ...STATUS_FLOW, 'CANCELLED'].map(s => (
          <button key={s} className={filter === s ? 'btn btn-primary' : 'btn btn-outline'}
            style={{ padding: '7px 14px', fontSize: '0.8rem' }} onClick={() => setFilter(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : orders.length === 0 ? (
        <div className="empty-state">No orders found.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map(order => (
            <div key={order.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong>Order #{order.id}</strong>
                  <p style={{ margin: '2px 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    {order.customerName} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <span className={`badge ${STATUS_COLORS[order.status]}`}>{order.status}</span>
              </div>
              <div style={{ margin: '10px 0' }}>
                {order.items.map((item, i) => (
                  <p key={i} style={{ margin: '2px 0', fontSize: '0.85rem' }}>{item.productName} × {item.quantity}</p>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{formatCurrency(order.totalAmount)}</strong>
                {nextStatus(order.status) && (
                  <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '7px 14px' }} onClick={() => advance(order)}>
                    Mark as {nextStatus(order.status)}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
