import React, { useEffect, useState } from 'react';
import * as adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';
import { formatCurrency } from '../utils/format';

const STATUS_OPTIONS = ['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK', 'REMOVED'];

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const notify = useNotify();

  const load = () => adminService.getAdminProducts({ size: 50 }).then(d => setProducts(d.content)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const changeStatus = async (product, status) => {
    await adminService.setProductStatus(product.id, status);
    notify.success(`${product.name} marked ${status}`);
    load();
  };

  if (loading) return <LoadingSpinner label="Loading products..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Product Management</h2>
      <div className="card" style={{ overflowX: 'auto', marginTop: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
              <th style={{ padding: 12 }}>Product</th>
              <th style={{ padding: 12 }}>Farmer</th>
              <th style={{ padding: 12 }}>Category</th>
              <th style={{ padding: 12 }}>Price</th>
              <th style={{ padding: 12 }}>Status</th>
              <th style={{ padding: 12 }}>Change Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: 12 }}>{p.name}</td>
                <td style={{ padding: 12 }}>{p.farmName}</td>
                <td style={{ padding: 12 }}>{p.category}</td>
                <td style={{ padding: 12 }}>{formatCurrency(p.price)}/{p.unit}</td>
                <td style={{ padding: 12 }}><span className="badge badge-verified">{p.status}</span></td>
                <td style={{ padding: 12 }}>
                  <select className="input" style={{ padding: '6px 8px', fontSize: '0.8rem' }}
                    value={p.status} onChange={(e) => changeStatus(p, e.target.value)}>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
