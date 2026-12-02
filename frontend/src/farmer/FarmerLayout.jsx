import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useNotify } from '../context/NotificationContext';

export default function FarmerLayout() {
  const { counts } = useNotify();
  const links = [
    { to: '/farmer', label: 'Dashboard', icon: 'grid', exact: true },
    { to: '/farmer/profile', label: 'My Profile', icon: 'user' },
    { to: '/farmer/products', label: 'My Products', icon: 'wheat' },
    { to: '/farmer/products/add', label: 'Add Product', icon: 'camera' },
    { to: '/farmer/orders', label: 'Orders', icon: 'package' },
    { to: '/farmer/chat', label: 'Chat', icon: 'message', badge: counts.messages },
    { to: '/notifications', label: 'Notifications', icon: 'bell', badge: counts.notifications },
  ];
  return (
    <div className="dashboard-layout">
      <Sidebar title="Farmer Panel" links={links} />
      <div style={{ flex: 1, minWidth: 0 }}><Outlet /></div>
    </div>
  );
}
