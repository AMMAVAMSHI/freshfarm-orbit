import React, { useEffect, useState } from 'react';
import * as adminService from '../services/adminService';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/format';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

const COLORS = ['#3f7d4e', '#e8a33d', '#647462', '#cf4a3d', '#2e9e5b', '#d99a1f'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => { adminService.getAdminDashboard().then(setData); }, []);

  if (!data) return <LoadingSpinner label="Loading dashboard..." />;

  const userSplit = [
    { name: 'Farmers', value: data.totalFarmers },
    { name: 'Customers', value: data.totalCustomers },
  ];

  const orderStatusData = [
    { name: 'Pending', value: data.pendingOrders },
    { name: 'Completed', value: data.completedOrders },
    { name: 'Other', value: Math.max(data.totalOrders - data.pendingOrders - data.completedOrders, 0) },
  ];

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Platform Overview</h2>

      <div className="grid grid-4" style={{ margin: '24px 0' }}>
        <DashboardCard label="Total Users" value={data.totalUsers} icon="👥" />
        <DashboardCard label="Total Farmers" value={data.totalFarmers} icon="👨‍🌾" />
        <DashboardCard label="Verified Farmers" value={data.verifiedFarmers} icon="✅" accent="#e6f4ea" />
        <DashboardCard label="Pending Verifications" value={data.pendingVerifications} icon="⏳" accent="#fdf3e0" />
        <DashboardCard label="Total Customers" value={data.totalCustomers} icon="🧑" />
        <DashboardCard label="Total Products" value={data.totalProducts} icon="🌾" />
        <DashboardCard label="Active Products" value={data.activeProducts} icon="📦" />
        <DashboardCard label="Total Orders" value={data.totalOrders} icon="🧾" />
        <DashboardCard label="Pending Orders" value={data.pendingOrders} icon="⏳" />
        <DashboardCard label="Completed Orders" value={data.completedOrders} icon="✅" />
        <DashboardCard label="Total Revenue" value={formatCurrency(data.totalRevenue)} icon="💰" accent="#fdf3e0" />
        <DashboardCard label="Reported Products" value={data.reportedProducts} icon="🚩" accent="#fbe7e6" />
      </div>

      <div className="grid grid-2" style={{ marginTop: 30 }}>
        <div className="card" style={{ padding: 20 }}>
          <h4>User Composition</h4>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={userSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {userSplit.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h4>Order Status Overview</h4>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={orderStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#3f7d4e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
