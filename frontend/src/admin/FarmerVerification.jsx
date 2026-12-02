import React, { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import * as adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';

export default function FarmerVerification() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const notify = useNotify();

  const load = () => adminService.getPendingFarmers({ size: 30 }).then(d => setFarmers(d.content)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const act = async (id, action) => {
    const remarks = action === 'REJECT' ? window.prompt('Reason for rejection (optional):') || '' : '';
    await adminService.verifyFarmer(id, action, remarks);
    notify.success(`Farmer ${action.toLowerCase()}d`);
    load();
  };

  if (loading) return <LoadingSpinner label="Loading pending farmers..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Farmer Verification</h2>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>Review and approve farmer registrations before they can sell.</p>

      {farmers.length === 0 ? (
        <div className="empty-state">No pending farmer verifications</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {farmers.map(f => (
            <div key={f.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h4 style={{ margin: 0 }}>{f.farmName}</h4>
                  <p style={{ margin: '4px 0', color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>{f.name} · {f.email} · {f.phone}</p>
                  <p style={{ margin: '4px 0', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                    <Icon name="pin" size={13} /> {f.village ? `${f.village}, ` : ''}{f.district}, {f.state}
                  </p>
                  <p style={{ margin: '4px 0', fontSize: '0.85rem' }}>Registered: {f.registeredAt ? new Date(f.registeredAt).toLocaleDateString('en-IN') : '-'}</p>
                  {f.description && <p style={{ margin: '8px 0 0', fontSize: '0.85rem' }}>{f.description}</p>}
                  <span className="badge badge-pending" style={{ marginTop: 8, display: 'inline-block' }}>{f.verificationStatus}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 140 }}>
                  <button className="btn btn-primary" onClick={() => act(f.id, 'APPROVE')}>Approve</button>
                  <button className="btn btn-danger" onClick={() => act(f.id, 'REJECT')}>Reject</button>
                  <button className="btn btn-outline" onClick={() => act(f.id, 'SUSPEND')}>Suspend</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
