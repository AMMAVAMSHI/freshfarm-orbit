import React, { useEffect, useState } from 'react';
import * as farmerService from '../services/farmerService';
import DashboardCard from '../components/DashboardCard';
import VerificationBadge from '../components/VerificationBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/format';

export default function FarmerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    Promise.all([farmerService.getFarmerDashboard(), farmerService.getMyFarmerProfile()])
      .then(([d, p]) => { setDashboard(d); setProfile(p); });
  }, []);

  if (!dashboard || !profile) return <LoadingSpinner label="Loading dashboard..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2>Welcome, {profile.name.split(' ')[0]}</h2>
        <VerificationBadge status={profile.verificationStatus} />
      </div>

      {profile.verificationStatus !== 'VERIFIED' && (
        <div className="card" style={{ padding: 16, background: 'var(--color-warning-light)', border: 'none', marginTop: 16 }}>
          <p style={{ margin: 0, fontSize: '0.88rem' }}>
            {profile.verificationStatus === 'PENDING'
              ? 'Your farm is awaiting admin verification. You will be able to list products once verified.'
              : 'Your farm verification was not approved. Please contact support for more information.'}
          </p>
        </div>
      )}

      <div className="grid grid-4" style={{ margin: '24px 0' }}>
        <DashboardCard label="Total Products" value={dashboard.totalProducts} icon="🌾" />
        <DashboardCard label="Active Products" value={dashboard.activeProducts} icon="✅" />
        <DashboardCard label="Total Orders" value={dashboard.totalOrders} icon="📦" />
        <DashboardCard label="Pending Orders" value={dashboard.pendingOrders} icon="⏳" />
        <DashboardCard label="Completed Orders" value={dashboard.completedOrders} icon="🎉" />
        <DashboardCard label="Total Sales" value={formatCurrency(dashboard.totalSales)} icon="💰" accent="#fdf3e0" />
        <DashboardCard label="Low Stock Products" value={dashboard.lowStockProducts} icon="⚠️" accent="#fbe7e6" />
      </div>
    </div>
  );
}
