import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { formatCurrency } from '../utils/format';
import { getProductGroup } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

/** One card per product name, e.g. "Tomato" with every farmer's listing behind it. */
export default function GroupCard({ group }) {
  const same = Number(group.minPrice) === Number(group.maxPrice);
  const { addItem } = useCart();
  const { user } = useAuth();
  const notify = useNotify();
  const [adding, setAdding] = useState(false);

  // Adds the cheapest in-stock listing of this product to the cart.
  const addCheapest = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user || user.role !== 'CUSTOMER') { notify.info('Please login as a customer to add items to cart.'); return; }
    if (adding) return;
    setAdding(true);
    try {
      const data = await getProductGroup(group.groupKey);
      const listings = (data?.listings || []).filter(l => l.availableStock == null || l.availableStock > 0);
      if (!listings.length) { notify.info('This product is out of stock right now.'); return; }
      const p = listings.reduce((a, b) => (Number(b.price) < Number(a.price) ? b : a));
      await addItem(p.id, p.minOrderQuantity || 1);
      notify.success(`${p.name} from ${p.farmName} added to cart`);
    } catch (err) {
      notify.error(err.response?.data?.message || 'Could not add to cart');
    } finally { setAdding(false); }
  };
  return (
    <Link to={`/marketplace/group/${encodeURIComponent(group.groupKey)}`} className="card card-interactive" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 176, position: 'relative', background: 'linear-gradient(160deg, var(--color-primary-soft), var(--color-primary-light))', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {group.imageDataUrl ? <img src={group.imageDataUrl} alt={group.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="wheat" size={40} />}
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {group.organicAvailable && <span className="badge" style={{ background: 'rgba(255,255,255,0.95)', color: 'var(--color-success)' }}><Icon name="leaf" size={12} /> Organic available</span>}
          {group.liveVerifiedAvailable && <span className="badge" style={{ background: 'var(--color-primary-darker)', color: 'var(--color-lime)' }}><Icon name="camera" size={12} /> Live photos</span>}
        </div>
      </div>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        <span style={{ fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: 650 }}>{group.category}</span>
        <h4 style={{ fontSize: '1.15rem', margin: 0 }}>{group.name}</h4>
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icon name="users" size={14} /> {group.farmerCount} farmer{group.farmerCount !== 1 ? 's' : ''} selling
        </p>
        <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', display: 'block' }}>{same ? 'Price' : 'Price range'}</span>
            <strong style={{ fontSize: '1.05rem', color: 'var(--color-primary-dark)', letterSpacing: '-0.02em' }}>
              {same ? formatCurrency(group.minPrice) : `${formatCurrency(group.minPrice)} \u2013 ${formatCurrency(group.maxPrice)}`}
              <span style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--color-text-muted)' }}> /{group.unit}</span>
            </strong>
          </div>
          <span className="btn btn-primary btn-sm btn-arrow" style={{ paddingRight: 4 }}>View <span className="arrow-chip" style={{ width: 24, height: 24 }}><Icon name="arrow" size={12} /></span></span>
        </div>
        <button type="button" className="btn btn-outline" style={{ width: '100%', marginTop: 10, fontSize: '0.86rem', padding: '10px' }} onClick={addCheapest} disabled={adding}>
          <Icon name="cart" size={16} /> {adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </Link>
  );
}
