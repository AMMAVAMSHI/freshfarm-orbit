import React, { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { useParams } from 'react-router-dom';
import { getFarmerProfile, getFarmerProducts } from '../services/farmerService';
import ProductCard from '../components/ProductCard';
import VerificationBadge from '../components/VerificationBadge';
import RatingStars from '../components/RatingStars';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

export default function FarmerProfilePage() {
  const { id } = useParams();
  const [farmer, setFarmer] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { user } = useAuth();
  const notify = useNotify();

  useEffect(() => {
    setLoading(true);
    Promise.all([getFarmerProfile(id), getFarmerProducts(id, { size: 20 })])
      .then(([f, p]) => { setFarmer(f); setProducts(p.content); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async (product) => {
    if (!user || user.role !== 'CUSTOMER') { notify.info('Please login as a customer.'); return; }
    await addItem(product.id, product.minOrderQuantity || 1);
    notify.success('Added to cart');
  };

  if (loading) return <LoadingSpinner label="Loading farmer profile..." />;
  if (!farmer) return <div className="empty-state">Farmer not found.</div>;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <div className="card" style={{ padding: 28, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', marginBottom: 30 }}>
        <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {farmer.profileImageDataUrl
            ? <img src={farmer.profileImageDataUrl} alt={farmer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <Icon name="user" size={34} />}
        </div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
            <h2 style={{ margin: 0 }}>{farmer.farmName}</h2>
            <VerificationBadge status={farmer.verificationStatus} />
          </div>
          <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>Managed by {farmer.name}</p>
          <p style={{ margin: '4px 0', color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
            <Icon name="pin" size={14} /> {farmer.village ? `${farmer.village}, ` : ''}{farmer.district}, {farmer.state}
          </p>
          <RatingStars value={farmer.averageRating} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <strong style={{ fontSize: '1.6rem' }}>{farmer.totalProducts}</strong>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Products</p>
        </div>
      </div>

      {farmer.description && (
        <div className="card" style={{ padding: 20, marginBottom: 30 }}>
          <h4>About the Farm</h4>
          <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>{farmer.description}</p>
          {farmer.farmingType && <p style={{ marginTop: 10 }}><span className="badge badge-verified">{farmer.farmingType}</span></p>}
        </div>
      )}

      <h3>Available Products</h3>
      {products.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)' }}>No active products from this farmer yet.</p>
      ) : (
        <div className="grid-cards">
          {products.map(p => <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} />)}
        </div>
      )}
    </div>
  );
}
