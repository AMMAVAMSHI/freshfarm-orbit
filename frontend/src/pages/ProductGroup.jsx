import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductGroup } from '../services/productService';
import ProductCard from '../components/ProductCard';
import PriceInsightCard from '../components/PriceInsightCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import { formatCurrency } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';
import * as customerService from '../services/customerService';

const SORTS = [['price_low', 'Price: low to high'], ['price_high', 'Price: high to low'], ['rating', 'Highest rated'], ['fresh', 'Freshest harvest'], ['nearest', 'Nearest farmer']];

/** Every farmer's listing for one product (e.g. all 10 tomato sellers), side by side. */
export default function ProductGroup() {
  const { groupKey } = useParams();
  const { addItem } = useCart();
  const { user } = useAuth();
  const notify = useNotify();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('price_low');
  const [coords, setCoords] = useState(null);
  const [insightFor, setInsightFor] = useState(null);

  useEffect(() => {
    setLoading(true);
    getProductGroup(groupKey, coords ? { lat: coords.lat, lng: coords.lng } : undefined)
      .then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, [groupKey, coords]);

  const listings = useMemo(() => {
    const l = [...(data?.listings || [])];
    const by = {
      price_low: (a, b) => a.price - b.price,
      price_high: (a, b) => b.price - a.price,
      rating: (a, b) => (b.averageRating || 0) - (a.averageRating || 0),
      fresh: (a, b) => new Date(b.harvestDate || 0) - new Date(a.harvestDate || 0),
      nearest: (a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9),
    }[sort];
    return l.sort(by);
  }, [data, sort]);

  const useLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (p) => { setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }); setSort('nearest'); },
      () => notify.error('Could not read your location. Allow location access and try again.'));
  };

  const handleAdd = async (p) => {
    if (!user || user.role !== 'CUSTOMER') { notify.info('Please login as a customer to add items to cart.'); return; }
    try { await addItem(p.id, p.minOrderQuantity || 1); notify.success(`${p.name} from ${p.farmName} added to cart`); }
    catch (err) { notify.error(err.response?.data?.message || 'Could not add to cart'); }
  };
  const handleWish = async (p) => {
    if (!user || user.role !== 'CUSTOMER') { notify.info('Please login as a customer to use the wishlist.'); return; }
    try { await customerService.addToWishlist(p.id); notify.success('Added to wishlist'); } catch { notify.error('Could not add to wishlist'); }
  };

  if (loading && !data) return <LoadingSpinner label="Loading farmers..." />;
  if (!data) return <div className="container" style={{ padding: 40 }}><div className="empty-state">No listings found for this product. <Link to="/marketplace" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Back to marketplace</Link></div></div>;

  const g = data.group;
  return (
    <div className="container" style={{ padding: '20px 24px 60px' }}>
      <Link to="/marketplace" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: 14 }}>
        <Icon name="arrowRight" size={14} style={{ transform: 'rotate(180deg)' }} /> All products
      </Link>

      {/* Summary band */}
      <div style={{ background: 'var(--color-primary-darker)', color: '#fff', borderRadius: 24, padding: '28px 30px', marginBottom: 26, display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow" style={{ color: 'var(--color-lime)' }}>{g.category}</p>
          <h1 style={{ color: '#fff', margin: 0, fontSize: 'clamp(1.8rem, 3.4vw, 2.6rem)' }}>{g.name}</h1>
          <p style={{ margin: '8px 0 0', color: 'rgba(255,255,255,0.75)' }}>{g.farmerCount} verified farmer{g.farmerCount !== 1 ? 's' : ''} &middot; {g.listingCount} listing{g.listingCount !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <Stat label="Lowest" value={formatCurrency(g.minPrice)} unit={g.unit} />
          <Stat label="Average" value={formatCurrency(g.avgPrice)} unit={g.unit} />
          <Stat label="Highest" value={formatCurrency(g.maxPrice)} unit={g.unit} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 20 }}>
        <select className="input" style={{ width: 210, minHeight: 40 }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort farmers">
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="btn btn-outline" onClick={useLocation}><Icon name="pin" size={16} /> {coords ? 'Location applied' : 'Sort by my location'}</button>
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Use "AI price check" on any listing to compare it with the market.</span>
      </div>

      <div className="grid-cards">
        {listings.map(p => (
          <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <ProductCard product={p} onAddToCart={handleAdd} onWishlist={handleWish} />
            <button className="btn btn-outline btn-sm" onClick={() => setInsightFor(p)}><Icon name="scale" size={15} /> AI price check</button>
          </div>
        ))}
      </div>

      {insightFor && (
        <Modal title={`AI price check: ${insightFor.farmName}`} onClose={() => setInsightFor(null)}>
          <p style={{ margin: '0 0 14px', color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
            {insightFor.name} at {formatCurrency(insightFor.price)} per {insightFor.unit}
          </p>
          <PriceInsightCard productId={insightFor.id} />
        </Modal>
      )}
    </div>
  );
}

function Stat({ label, value, unit }) {
  return (
    <div className="glass" style={{ padding: '12px 18px', minWidth: 110 }}>
      <div style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.75 }}>{label}</div>
      <strong style={{ fontSize: '1.3rem', letterSpacing: '-0.02em' }}>{value}</strong>
      <span style={{ fontSize: '0.72rem', opacity: 0.7 }}> /{unit}</span>
    </div>
  );
}
