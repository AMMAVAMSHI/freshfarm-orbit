import React, { useEffect, useState } from 'react';
import * as adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';
import { formatDate } from '../utils/format';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [keyword, setKeyword] = useState('');
  const notify = useNotify();

  const load = () => {
    setLoading(true);
    adminService.getUsers({ role: role || undefined, keyword: keyword || undefined, size: 50 })
      .then(d => setUsers(d.content))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [role]);

  const toggleActive = async (user) => {
    await adminService.setUserStatus(user.id, !user.active);
    notify.success(`${user.name} ${!user.active ? 'activated' : 'deactivated'}`);
    load();
  };

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>User Management</h2>

      <div style={{ display: 'flex', gap: 10, margin: '20px 0', flexWrap: 'wrap' }}>
        <input className="input" style={{ maxWidth: 260 }} placeholder="Search by name or email"
          value={keyword} onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()} />
        <select className="input" style={{ maxWidth: 180 }} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="FARMER">Farmer</option>
          <option value="CUSTOMER">Customer</option>
        </select>
        <button className="btn btn-primary" onClick={load}>Search</button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: 12 }}>Name</th>
                <th style={{ padding: 12 }}>Email</th>
                <th style={{ padding: 12 }}>Role</th>
                <th style={{ padding: 12 }}>Joined</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: 12 }}>{u.name}</td>
                  <td style={{ padding: 12 }}>{u.email}</td>
                  <td style={{ padding: 12 }}>{u.role}</td>
                  <td style={{ padding: 12 }}>{formatDate(u.createdAt)}</td>
                  <td style={{ padding: 12 }}>
                    <span className={`badge ${u.active ? 'badge-verified' : 'badge-rejected'}`}>{u.active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td style={{ padding: 12 }}>
                    <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => toggleActive(u)}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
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
