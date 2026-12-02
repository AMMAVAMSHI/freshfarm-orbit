import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: 'grid', exact: true },
  { to: '/admin/verification', label: 'Farmer Verification', icon: 'shield' },
  { to: '/admin/users', label: 'Users', icon: 'users' },
  { to: '/admin/products', label: 'Products', icon: 'wheat' },
  { to: '/admin/reports', label: 'Reported Products', icon: 'flag' },
  { to: '/notifications', label: 'Notifications', icon: 'bell' },
];

export default function AdminLayout() {
  return (
    <div className="dashboard-layout">
      <Sidebar title="Admin Panel" links={LINKS} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Outlet />
      </div>
    </div>
  );
}
