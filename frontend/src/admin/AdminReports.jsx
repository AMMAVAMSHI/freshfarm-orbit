import React, { useEffect, useState } from 'react';
import * as adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';
import { formatDate } from '../utils/format';

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const notify = useNotify();

  const load = () => adminService.getReports({ size: 30 }).then(d => setReports(d.content)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const resolve = async (report, deactivate) => {
    await adminService.resolveReport(report.id, 'RESOLVED', deactivate);
    notify.success('Report resolved');
    load();
  };

  const dismiss = async (report) => {
    await adminService.resolveReport(report.id, 'DISMISSED', false);
    notify.info('Report dismissed');
    load();
  };

  if (loading) return <LoadingSpinner label="Loading reports..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Reported Products</h2>
      {reports.length === 0 ? (
        <div className="empty-state">No open reports</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
          {reports.map(r => (
            <div key={r.id} className="card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <strong>{r.product?.name}</strong>
                <p style={{ margin: '4px 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Reason: {r.reason}</p>
                {r.details && <p style={{ margin: '4px 0', fontSize: '0.85rem' }}>{r.details}</p>}
                <p style={{ margin: '4px 0', fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Reported {formatDate(r.createdAt)}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 160 }}>
                <button className="btn btn-danger" onClick={() => resolve(r, true)}>Deactivate Product</button>
                <button className="btn btn-outline" onClick={() => resolve(r, false)}>Mark Resolved</button>
                <button className="btn btn-ghost" onClick={() => dismiss(r)}>Dismiss</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
