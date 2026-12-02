import React from 'react';
import Icon from '../components/Icon';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import { useNotify } from '../context/NotificationContext';

export default function Cart() {
  const { cart, subtotal, removeItem, addItem, loading } = useCart();
  const navigate = useNavigate();
  const notify = useNotify();

  const updateQty = async (item, qty) => {
    if (qty < 0.1) return;
    if (qty > item.availableStock) { notify.error('Exceeds available stock'); return; }
    await addItem(item.productId, qty);
  };

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Your Cart</h2>

      {loading ? <p>Loading cart...</p> : cart.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: 12, display: 'inline-flex' }}>Browse Marketplace</Link>
        </div>
      ) : (
        <div className="grid grid-2" style={{ gridTemplateColumns: '1fr 320px', alignItems: 'start', gap: 30 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {cart.map(item => (
              <div key={item.id} className="card" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: 10, background: 'var(--color-primary-light)', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.imageDataUrl ? <img src={item.imageDataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="wheat" size={22} />}
                </div>
                <div style={{ flex: 1 }}>
                  <strong>{item.productName}</strong>
                  <p style={{ margin: '2px 0', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{item.farmName}</p>
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>{formatCurrency(item.price)} / {item.unit}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button className="btn btn-ghost" style={{ padding: '4px 10px' }} onClick={() => updateQty(item, item.quantity - 0.5)}>−</button>
                  <span style={{ minWidth: 32, textAlign: 'center' }}>{item.quantity}</span>
                  <button className="btn btn-ghost" style={{ padding: '4px 10px' }} onClick={() => updateQty(item, item.quantity + 0.5)}>+</button>
                </div>
                <strong style={{ width: 90, textAlign: 'right' }}>{formatCurrency(item.lineTotal)}</strong>
                <button className="btn btn-ghost" style={{ color: 'var(--color-danger)' }} onClick={() => removeItem(item.productId)} aria-label="Remove"><Icon name="x" size={16} /></button>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: 22, position: 'sticky', top: 90 }}>
            <h4>Order Summary</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '14px 0' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Delivery charges calculated at checkout.</p>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 10 }} onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
