import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as customerService from '../services/customerService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const notify = useNotify();

  const load = () => customerService.getWishlist().then(setProducts).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const moveToCart = async (product) => {
    await addItem(product.id, product.minOrderQuantity || 1);
    await customerService.removeFromWishlist(product.id);
    notify.success('Moved to cart');
    load();
  };

  if (loading) return <LoadingSpinner label="Loading wishlist..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Wishlist</h2>
      {products.length === 0 ? (
        <div className="empty-state">
          <p>Your wishlist is empty.</p>
          <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: 12, display: 'inline-flex' }}>Browse Marketplace</Link>
        </div>
      ) : (
        <div className="grid-cards">
          {products.map(p => <ProductCard key={p.id} product={p} onAddToCart={moveToCart} />)}
        </div>
      )}
    </div>
  );
}
