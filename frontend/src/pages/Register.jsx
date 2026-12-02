import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

export default function Register() {
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'farmer' ? 'farmer' : 'customer');
  const { registerCustomer, registerFarmer, loading } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const [customerForm, setCustomerForm] = useState({
    name: '', email: '', phone: '', password: '', address: '', city: '', state: '', pincode: ''
  });

  const [farmerForm, setFarmerForm] = useState({
    name: '', email: '', phone: '', password: '', farmName: '', farmAddress: '', village: '',
    district: '', state: '', pincode: '', farmingType: 'ORGANIC', description: '', verificationInfo: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      let user;
      if (role === 'customer') {
        user = await registerCustomer(customerForm);
      } else {
        user = await registerFarmer(farmerForm);
      }
      notify.success(`Welcome to FreshFarm Orbit, ${user.name}!`);
      navigate(role === 'farmer' ? '/farmer' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 560, padding: '48px 24px 60px' }}>
      <div className="card" style={{ padding: 32 }}>
        <h2 style={{ textAlign: 'center' }}>Join FreshFarm Orbit</h2>

        <div style={{ display: 'flex', gap: 8, background: 'var(--color-bg)', padding: 4, borderRadius: 14, margin: '20px 0', border: '1px solid var(--color-border)' }}>
          <button type="button" onClick={() => setRole('customer')}
            className={role === 'customer' ? 'btn btn-primary' : 'btn btn-ghost'} style={{ flex: 1 }}>
            I'm a Customer
          </button>
          <button type="button" onClick={() => setRole('farmer')}
            className={role === 'farmer' ? 'btn btn-primary' : 'btn btn-ghost'} style={{ flex: 1 }}>
            I'm a Farmer
          </button>
        </div>

        {error && <div style={{ background: '#fbe7e6', color: 'var(--color-danger)', padding: '10px 14px', borderRadius: 10, fontSize: '0.85rem', marginBottom: 16 }}>{error}</div>}

        {role === 'customer' ? (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid grid-2">
              <Field label="Full Name" value={customerForm.name} onChange={(v) => setCustomerForm({ ...customerForm, name: v })} required />
              <Field label="Phone" value={customerForm.phone} onChange={(v) => setCustomerForm({ ...customerForm, phone: v })} required />
            </div>
            <Field label="Email" type="email" value={customerForm.email} onChange={(v) => setCustomerForm({ ...customerForm, email: v })} required />
            <Field label="Password" type="password" value={customerForm.password} onChange={(v) => setCustomerForm({ ...customerForm, password: v })} required />
            <Field label="Address" value={customerForm.address} onChange={(v) => setCustomerForm({ ...customerForm, address: v })} />
            <div className="grid grid-3">
              <Field label="City" value={customerForm.city} onChange={(v) => setCustomerForm({ ...customerForm, city: v })} />
              <Field label="State" value={customerForm.state} onChange={(v) => setCustomerForm({ ...customerForm, state: v })} />
              <Field label="Pincode" value={customerForm.pincode} onChange={(v) => setCustomerForm({ ...customerForm, pincode: v })} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Create Customer Account'}</button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid grid-2">
              <Field label="Full Name" value={farmerForm.name} onChange={(v) => setFarmerForm({ ...farmerForm, name: v })} required />
              <Field label="Phone" value={farmerForm.phone} onChange={(v) => setFarmerForm({ ...farmerForm, phone: v })} required />
            </div>
            <Field label="Email" type="email" value={farmerForm.email} onChange={(v) => setFarmerForm({ ...farmerForm, email: v })} required />
            <Field label="Password" type="password" value={farmerForm.password} onChange={(v) => setFarmerForm({ ...farmerForm, password: v })} required />
            <Field label="Farm / Business Name" value={farmerForm.farmName} onChange={(v) => setFarmerForm({ ...farmerForm, farmName: v })} required />
            <Field label="Farm Address" value={farmerForm.farmAddress} onChange={(v) => setFarmerForm({ ...farmerForm, farmAddress: v })} />
            <div className="grid grid-3">
              <Field label="Village" value={farmerForm.village} onChange={(v) => setFarmerForm({ ...farmerForm, village: v })} />
              <Field label="District" value={farmerForm.district} onChange={(v) => setFarmerForm({ ...farmerForm, district: v })} />
              <Field label="State" value={farmerForm.state} onChange={(v) => setFarmerForm({ ...farmerForm, state: v })} />
            </div>
            <div className="grid grid-2">
              <Field label="Pincode" value={farmerForm.pincode} onChange={(v) => setFarmerForm({ ...farmerForm, pincode: v })} />
              <div>
                <label className="field-label">Farming Type</label>
                <select className="input" value={farmerForm.farmingType} onChange={(e) => setFarmerForm({ ...farmerForm, farmingType: e.target.value })}>
                  <option value="ORGANIC">Organic</option>
                  <option value="NATURAL">Natural</option>
                  <option value="CONVENTIONAL">Conventional</option>
                  <option value="MIXED">Mixed</option>
                </select>
              </div>
            </div>
            <div>
              <label className="field-label">Farm Description</label>
              <textarea className="input" rows={3} value={farmerForm.description} onChange={(e) => setFarmerForm({ ...farmerForm, description: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Verification Information (land records, certificates, etc.)</label>
              <textarea className="input" rows={2} value={farmerForm.verificationInfo} onChange={(e) => setFarmerForm({ ...farmerForm, verificationInfo: e.target.value })} placeholder="Describe documents you can provide for verification" />
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
              Your account will be created with <strong>PENDING</strong> verification status. An admin will review your farm details before you can list products.
            </p>
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Register as Farmer'}</button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <div>
      <label className="field-label">{label}{required && ' *'}</label>
      <input className="input" type={type} value={value} required={required} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
