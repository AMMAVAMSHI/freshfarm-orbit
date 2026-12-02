import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct, getProductReviews } from '../services/productService';
import { formatCurrency, formatDate } from '../utils/format';
import FreshnessBadge from '../components/FreshnessBadge';
import VerificationBadge from '../components/VerificationBadge';
import RatingStars from '../components/RatingStars';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';
import * as customerService from '../services/customerService';
import Icon from '../components/Icon';
import PriceInsightCard from '../components/PriceInsightCard';
import { formatDateTime } from '../utils/format';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const notify = useNotify();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('INCORRECT_INFORMATION');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([getProduct(id), getProductReviews(id, { page: 0, size: 10 })])
      .then(([p, r]) => { setProduct(p); setQuantity(p.minOrderQuantity || 1); setReviews(r.content); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading product..." />;
  if (!product) return <div className="empty-state">Product not found.</div>;

  const images = product.images || [];
  const isExpired = product.status === 'EXPIRED' || product.freshnessStatus === 'EXPIRED';

  const handleAddToCart = async () => {
    if (!user || user.role !== 'CUSTOMER') { notify.info('Please login as a customer.'); return; }
    try {
      await addItem(product.id, quantity);
      notify.success('Added to cart');
    } catch (err) {
      notify.error(err.response?.data?.message || 'Could not add to cart');
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const handleWishlist = async () => {
    if (!user || user.role !== 'CUSTOMER') { notify.info('Please login as a customer.'); return; }
    await customerService.addToWishlist(product.id);
    notify.success('Added to wishlist');
  };

  const handleChat = async () => {
    if (!user || user.role !== 'CUSTOMER') { notify.info('Please login as a customer to chat with the farmer.'); return; }
    const convo = await customerService.startConversation(product.farmerId, product.id);
    navigate(`/chat?c=${convo.id}`);
  };

  const submitReport = async () => {
    await customerService.reportProduct({ productId: product.id, reason: reportReason, details: reportDetails });
    notify.success('Thank you - the product has been reported to our admin team.');
    setReportOpen(false);
  };

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <div className="grid grid-2" style={{ gap: 40, alignItems: 'start' }}>
        {/* Image gallery */}
        <div>
          <div style={{ height: 380, borderRadius: 20, overflow: 'hidden', background: 'var(--color-primary-light)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            {images.length > 0
              ? <img src={images[activeImg].dataUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <Icon name="wheat" size={60} />}
          </div>
          {images[activeImg]?.liveCapture && (
            <div style={{ marginTop: 10, background: 'var(--color-primary-darker)', color: '#fff', borderRadius: 14, padding: '12px 14px', fontSize: '0.8rem', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--color-lime)' }}><Icon name="camera" size={18} /></span>
              <div>
                <strong style={{ color: 'var(--color-lime)' }}>Live-captured photo</strong>
                <div style={{ opacity: 0.85 }}>
                  Taken {formatDateTime(images[activeImg].capturedAt)} at {Number(images[activeImg].captureLatitude).toFixed(4)}, {Number(images[activeImg].captureLongitude).toFixed(4)}
                  {' '}<a href={`https://www.openstreetmap.org/?mlat=${images[activeImg].captureLatitude}&mlon=${images[activeImg].captureLongitude}#map=16/${images[activeImg].captureLatitude}/${images[activeImg].captureLongitude}`} target="_blank" rel="noreferrer" style={{ color: 'var(--color-lime)', textDecoration: 'underline' }}>View on map</a>
                </div>
              </div>
            </div>
          )}
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              {images.map((img, i) => (
                <img key={img.id} src={img.dataUrl} onClick={() => setActiveImg(i)} alt=""
                  style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', cursor: 'pointer', border: activeImg === i ? '2px solid var(--color-primary)' : '2px solid transparent' }} />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {isExpired && (
            <div style={{ background: 'var(--color-danger-light)', color: 'var(--color-danger)', border: '1px solid #efc2bd', borderRadius: 14, padding: '12px 16px', marginBottom: 14, display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600 }}>
              <Icon name="alert" size={18} /> Item expired. This product can no longer be ordered.
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <FreshnessBadge status={product.freshnessStatus} />
            {product.organic && <span className="badge badge-verified">Organic</span>}
          </div>
          <h1 style={{ marginBottom: 4 }}>{product.name}</h1>
          <RatingStars value={product.averageRating} size={16} />
          <p style={{ color: 'var(--color-text-muted)', margin: '12px 0' }}>{product.description}</p>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: '16px 0' }}>
            <strong style={{ fontSize: '2rem', color: 'var(--color-primary-dark)' }}>{formatCurrency(product.price)}</strong>
            <span style={{ color: 'var(--color-text-muted)' }}>/ {product.unit}</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {product.availableStock} {product.unit} available · Min order: {product.minOrderQuantity} {product.unit}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
            <label className="field-label" style={{ margin: 0 }}>Quantity</label>
            <input type="number" className="input" style={{ width: 100 }} min={product.minOrderQuantity} max={product.availableStock}
              step="0.1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleAddToCart} disabled={isExpired}>Add to Cart</button>
            <button className="btn btn-accent" onClick={handleBuyNow} disabled={isExpired}>Buy Now</button>
            <button className="btn btn-outline" onClick={handleWishlist}><Icon name="heart" size={16} /> Wishlist</button>
            <button className="btn btn-outline" onClick={handleChat}><Icon name="message" size={16} /> Chat with Farmer</button>
          </div>

          <div className="card" style={{ marginTop: 24, padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0 }}>{product.farmName}</h4>
              <VerificationBadge status={product.farmerVerificationStatus} />
            </div>
            <p style={{ margin: '6px 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Sold by {product.farmerName}</p>
            <a href={`/farmers/${product.farmerId}`} style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600 }}>View Farmer Profile</a>
          </div>
        </div>
      </div>

      {/* AI price comparison */}
      <section className="card" style={{ marginTop: 40, padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ color: 'var(--color-primary)' }}><Icon name="scale" size={20} /></span>
          <h3 style={{ margin: 0 }}>Price vs market</h3>
        </div>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>
          How this farmer&rsquo;s price compares with the market and with other farmers selling the same product.
        </p>
        <PriceInsightCard productId={product.id} />
      </section>

      {/* Transparency section */}
      <section className="card" style={{ marginTop: 40, padding: 28 }}>
        <h3>Product Transparency</h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 20 }}>
          Freshness status is calculated from harvest and expiry dates. It is a transparency aid, not a food-safety guarantee.
        </p>
        <div className="grid grid-4">
          <TransparencyItem label="Cultivation Date" value={formatDate(product.cultivationDate)} />
          <TransparencyItem label="Harvest Date" value={formatDate(product.harvestDate)} />
          <TransparencyItem label="Expiry Date" value={formatDate(product.expiryDate)} />
          <TransparencyItem label="Storage Method" value={product.storageMethod || '-'} />
          <TransparencyItem label="Farming Method" value={product.farmingMethod || '-'} />
          <TransparencyItem label="Product Origin" value={product.location || '-'} />
          <TransparencyItem label="Category" value={product.category} />
          <TransparencyItem label="Current Availability" value={`${product.availableStock} ${product.unit}`} />
        </div>
      </section>

      {/* Reviews */}
      <section style={{ marginTop: 40 }}>
        <h3>Customer Reviews</h3>
        {reviews.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>No reviews yet for this product.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {reviews.map(r => (
              <div key={r.id} className="card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{r.customerName}</strong>
                  <RatingStars value={r.rating} />
                </div>
                {r.reviewText && <p style={{ margin: '8px 0 0', fontSize: '0.88rem' }}>{r.reviewText}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <button onClick={() => setReportOpen(true)} className="btn btn-ghost" style={{ marginTop: 24, color: 'var(--color-danger)', fontSize: '0.82rem' }}>
        <Icon name="flag" size={15} /> Report this product
      </button>

      {reportOpen && (
        <Modal title="Report Product" onClose={() => setReportOpen(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setReportOpen(false)}>Cancel</button>
            <button className="btn btn-danger" onClick={submitReport}>Submit Report</button>
          </>}>
          <label className="field-label">Reason</label>
          <select className="input" value={reportReason} onChange={(e) => setReportReason(e.target.value)} style={{ marginBottom: 14 }}>
            <option value="INCORRECT_INFORMATION">Incorrect product information</option>
            <option value="SUSPICIOUS_QUALITY">Suspicious quality</option>
            <option value="INCORRECT_PRICE">Incorrect price</option>
            <option value="MISLEADING_IMAGE">Misleading image</option>
            <option value="EXPIRED_PRODUCT">Expired product</option>
            <option value="OTHER">Other issue</option>
          </select>
          <label className="field-label">Details</label>
          <textarea className="input" rows={3} value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} />
        </Modal>
      )}
    </div>
  );
}

function TransparencyItem({ label, value }) {
  return (
    <div>
      <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</p>
      <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{value}</p>
    </div>
  );
}
