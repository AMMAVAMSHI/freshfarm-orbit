import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as farmerService from '../services/farmerService';
import LoadingSpinner from '../components/LoadingSpinner';
import FreshnessBadge from '../components/FreshnessBadge';
import { formatCurrency } from '../utils/format';
import Icon from '../components/Icon';
import { useNotify } from '../context/NotificationContext';

export default function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const notify = useNotify();

  const load = () => farmerService.getMyProducts({ size: 50 }).then(d => setProducts((d.content || []).filter(p => p.status !== 'REMOVED'))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleDelete = async (product) => {
    if (!window.confirm(`Remove ${product.name} from your listings?`)) return;
    await farmerService.deleteProduct(product.id);
    notify.success('Product removed');
    load();
  };

  if (loading) return <LoadingSpinner label="Loading your products..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>My Products</h2>
        <Link to="/farmer/products/add" className="btn btn-primary">+ Add Product</Link>
      </div>

      {products.some(p => p.status === 'EXPIRED' || p.freshnessStatus === 'EXPIRED') && (
        <div style={{ marginTop: 16, background: 'var(--color-danger-light)', color: 'var(--color-danger)', border: '1px solid #efc2bd', borderRadius: 14, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'center' }}>
          <Icon name="alert" size={18} />
          <span style={{ fontSize: '0.88rem' }}><strong>Item expired.</strong> Some of your products have passed their expiry date and are hidden from customers. Please remove them below, or edit the expiry date if it was entered wrongly.</span>
        </div>
      )}

      {products.length === 0 ? (
        <div className="empty-state">
          <p>You haven't listed any products yet.</p>
          <Link to="/farmer/products/add" className="btn btn-primary" style={{ marginTop: 12, display: 'inline-flex' }}>Add Your First Product</Link>
        </div>
      ) : (
        <div className="card" style={{ overflowX: 'auto', marginTop: 20 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: 12 }}>Product</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Price</th>
                <th style={{ padding: 12 }}>Stock</th>
                <th style={{ padding: 12 }}>Freshness</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)', background: (p.status === 'EXPIRED' || p.freshnessStatus === 'EXPIRED') ? 'var(--color-danger-light)' : undefined }}>
                  <td style={{ padding: 12 }}>{p.name}</td>
                  <td style={{ padding: 12 }}>{p.category}</td>
                  <td style={{ padding: 12 }}>{formatCurrency(p.price)}/{p.unit}</td>
                  <td style={{ padding: 12 }}>{p.availableStock} {p.unit}</td>
                  <td style={{ padding: 12 }}><FreshnessBadge status={p.freshnessStatus} /></td>
                  <td style={{ padding: 12 }}>{(p.status === 'EXPIRED' || p.freshnessStatus === 'EXPIRED') ? <span className="badge badge-expired">Item expired</span> : <span className="badge badge-verified">{p.status.replace('_', ' ')}</span>}</td>
                  <td style={{ padding: 12, display: 'flex', gap: 8 }}>
                    <Link to={`/farmer/products/${p.id}/edit`} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>Edit</Link>
                    <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.78rem', color: 'var(--color-danger)' }} onClick={() => handleDelete(p)}>{(p.status === 'EXPIRED' || p.freshnessStatus === 'EXPIRED') ? 'Remove item' : 'Delete'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
