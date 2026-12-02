import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import * as customerService from '../services/customerService';
import { useNotify } from '../context/NotificationContext';

export default function Checkout() {
  const { cart, subtotal, refreshCart } = useCart();
  const navigate = useNavigate();
  const notify = useNotify();
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    customerService.getMyProfile().then(p => {
      setAddress([p.address, p.city, p.state, p.pincode].filter(Boolean).join(', '));
    }).catch(() => {});
  }, []);

  const handlePlaceOrder = async () => {
    if (!address.trim()) { notify.error('Please provide a delivery address'); return; }
    setPlacing(true);
    try {
      const order = await customerService.placeOrder(address);
      notify.success('Order placed successfully!');
      await refreshCart();
      navigate(`/orders/${order.id}`);
    } catch (err) {
      notify.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return <div className="container" style={{ padding: 60 }}><div className="empty-state">Your cart is empty.</div></div>;
  }

  return (
    <div className="container" style={{ padding: '32px 24px 60px', maxWidth: 760 }}>
      <h2>Checkout</h2>

      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <h4>Delivery Address</h4>
        <textarea className="input" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter your delivery address" />
      </div>

      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <h4>Order Items</h4>
        {cart.map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-border)', fontSize: '0.9rem' }}>
            <span>{item.productName} × {item.quantity} {item.unit}</span>
            <strong>{formatCurrency(item.lineTotal)}</strong>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, fontSize: '1.05rem' }}>
          <strong>Total</strong>
          <strong style={{ color: 'var(--color-primary-dark)' }}>{formatCurrency(subtotal)}</strong>
        </div>
      </div>

      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>
        No online payment is required for this demo checkout — your order will be placed directly with the farmer.
      </p>

      <button className="btn btn-primary" style={{ width: '100%', padding: 14 }} disabled={placing} onClick={handlePlaceOrder}>
        {placing ? 'Placing Order...' : `Place Order · ${formatCurrency(subtotal)}`}
      </button>
    </div>
  );
}
