import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

export default function Login() {
  const { loginCustomer, loading } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await loginCustomer(form);
      notify.success(`Welcome back, ${user.name}!`);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'FARMER') navigate('/farmer');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 420, padding: '60px 24px' }}>
      <div className="card" style={{ padding: 32 }}>
        <h2 style={{ textAlign: 'center' }}>Welcome Back</h2>
        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginBottom: 24, fontSize: '0.9rem' }}>
          Log in to FreshFarm Orbit
        </p>

        {error && <div style={{ background: '#fbe7e6', color: 'var(--color-danger)', padding: '10px 14px', borderRadius: 10, fontSize: '0.85rem', marginBottom: 16 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="field-label">Email</label>
            <input className="input" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </div>
          <div>
            <label className="field-label">Password</label>
            <input className="input" type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Register</Link>
        </p>

        <div style={{ marginTop: 20, padding: 14, background: 'var(--color-primary-light)', borderRadius: 10, fontSize: '0.78rem', color: 'var(--color-primary-dark)' }}>
          <strong>Demo logins:</strong><br />
          Admin: admin@freshfarmorbit.com / Admin@123<br />
          Farmer: ramesh.farmer@freshfarmorbit.com / Farmer@123<br />
          Customer: anjali@example.com / Customer@123
        </div>
      </div>
    </div>
  );
}
