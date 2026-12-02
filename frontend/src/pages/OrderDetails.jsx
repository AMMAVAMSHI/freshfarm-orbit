import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as customerService from '../services/customerService';
import { formatCurrency, formatDate } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { useNotify } from '../context/NotificationContext';

const TIMELINE = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const notify = useNotify();

  const load = () => customerService.getOrder(id).then(setOrder).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]);

  const handleCancel = async () => {
    await customerService.cancelOrder(id);
    notify.success('Order cancelled');
    load();
  };

  const submitReview = async () => {
    await customerService.addReview({ orderId: Number(id), productId: reviewOpen.productId, rating, reviewText });
    notify.success('Thank you for your review!');
    setReviewOpen(null);
  };

  if (loading) return <LoadingSpinner label="Loading order..." />;
  if (!order) return <div className="empty-state">Order not found.</div>;

  const currentIndex = TIMELINE.indexOf(order.status);
  const cancelled = order.status === 'CANCELLED';

  return (
    <div className="container" style={{ padding: '32px 24px 60px', maxWidth: 800 }}>
      <h2>Order #{order.id}</h2>
      <p style={{ color: 'var(--color-text-muted)' }}>{formatDate(order.createdAt)} · {order.farmName}</p>

      {!cancelled && (
        <div className="card" style={{ padding: 24, margin: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            {TIMELINE.map((step, i) => (
              <div key={step} style={{ textAlign: 'center', flex: 1, position: 'relative' }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%', margin: '0 auto 6px',
                  background: i <= currentIndex ? 'var(--color-primary)' : '#e1e8e3',
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700
                }}>{i <= currentIndex ? '\u2713' : i + 1}</div>
                <p style={{ fontSize: '0.7rem', margin: 0, color: i <= currentIndex ? 'var(--color-primary-dark)' : 'var(--color-text-muted)' }}>{step}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {cancelled && <div className="badge badge-rejected" style={{ margin: '16px 0' }}>Order Cancelled</div>}

      <div className="card" style={{ padding: 20 }}>
        <h4>Items</h4>
        {order.items.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
            <span>{item.productName} × {item.quantity}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <strong>{formatCurrency(item.lineTotal)}</strong>
              {order.status === 'DELIVERED' && (
                <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={() => setReviewOpen(item)}>Rate & Review</button>
              )}
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, fontSize: '1.05rem' }}>
          <strong>Total</strong>
          <strong style={{ color: 'var(--color-primary-dark)' }}>{formatCurrency(order.totalAmount)}</strong>
        </div>
      </div>

      <div className="card" style={{ padding: 20, marginTop: 16 }}>
        <h4>Delivery Address</h4>
        <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>{order.deliveryAddress}</p>
      </div>

      {['PENDING', 'CONFIRMED'].includes(order.status) && (
        <button className="btn btn-danger" style={{ marginTop: 20 }} onClick={handleCancel}>Cancel Order</button>
      )}

      {reviewOpen && (
        <Modal title={`Review ${reviewOpen.productName}`} onClose={() => setReviewOpen(null)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setReviewOpen(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={submitReview}>Submit Review</button>
          </>}>
          <label className="field-label">Rating</label>
          <select className="input" value={rating} onChange={(e) => setRating(Number(e.target.value))} style={{ marginBottom: 14 }}>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Star{n > 1 && 's'}</option>)}
          </select>
          <label className="field-label">Review</label>
          <textarea className="input" rows={3} value={reviewText} onChange={(e) => setReviewText(e.target.value)} />
        </Modal>
      )}
    </div>
  );
}
