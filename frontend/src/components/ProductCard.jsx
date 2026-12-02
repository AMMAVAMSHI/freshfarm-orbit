import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/format';
import FreshnessBadge from './FreshnessBadge';
import RatingStars from './RatingStars';
import Icon from './Icon';

export default function ProductCard({ product, onAddToCart, onWishlist }) {
  const [hovered, setHovered] = useState(false);
  const primaryImage = product.images && product.images.length > 0
    ? (product.images.find(i => i.primary) || product.images[0]).dataUrl
    : null;

  return (
    <div className="card card-interactive" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <Link to={`/products/${product.id}`} style={{ display: 'block' }}>
        <div style={{ height: 176, background: 'linear-gradient(160deg, var(--color-primary-soft), var(--color-primary-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', color: 'var(--color-primary)' }}>
          {primaryImage
            ? <img src={primaryImage} alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: hovered ? 'scale(1.05)' : 'scale(1)', transition: 'transform 0.35s var(--ease-out)' }} />
            : <Icon name="wheat" size={40} />}
          <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {product.organic && <span className="badge" style={{ background: 'rgba(255,255,255,0.95)', color: 'var(--color-success)' }}><Icon name="leaf" size={12} /> Organic</span>}
            {product.liveVerified && <span className="badge" style={{ background: 'var(--color-primary-darker)', color: 'var(--color-lime)' }}><Icon name="camera" size={12} /> Live photo</span>}
          </div>
          {onWishlist && (
            <button onClick={(e) => { e.preventDefault(); onWishlist(product); }} aria-label="Add to wishlist"
              style={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.95)', color: 'var(--color-primary-dark)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-xs)' }}>
              <Icon name="heart" size={16} />
            </button>
          )}
        </div>
      </Link>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 7, flex: 1 }}>
        <FreshnessBadge status={product.freshnessStatus} />
        <Link to={`/products/${product.id}`}>
          <h4 style={{ fontSize: '1rem', margin: '2px 0', color: 'var(--color-ink)' }}>{product.name}</h4>
        </Link>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
          {product.farmName}
          {product.farmerVerificationStatus === 'VERIFIED' && <Icon name="shield" size={14} style={{ color: 'var(--color-success)' }} />}
        </p>
        <RatingStars value={product.averageRating} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
          <strong style={{ fontSize: '1.2rem', color: 'var(--color-primary-dark)', letterSpacing: '-0.02em' }}>
            {formatCurrency(product.price)}<span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>/{product.unit}</span>
          </strong>
          {product.distanceKm != null && (
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}><Icon name="pin" size={12} /> {product.distanceKm} km</span>
          )}
        </div>
        {onAddToCart && (
          <button className="btn btn-primary" style={{ width: '100%', marginTop: 6, fontSize: '0.86rem', padding: '10px' }} onClick={() => onAddToCart(product)}>
            <Icon name="cart" size={16} /> Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}
