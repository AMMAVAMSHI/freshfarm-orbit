import React, { useEffect, useState } from 'react';
import * as farmerService from '../services/farmerService';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';

export default function FarmerProfileEdit() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const notify = useNotify();

  useEffect(() => {
    farmerService.getMyFarmerProfile().then(setForm).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await farmerService.updateMyFarmerProfile(form);
      if (imageFile) await farmerService.uploadFarmerProfileImage(imageFile);
      notify.success('Profile updated');
    } catch {
      notify.error('Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px', maxWidth: 640 }}>
      <h2>My Farm Profile</h2>

      <div className="card" style={{ padding: 24, marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label className="field-label">Profile Photo</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
        </div>
        <div className="grid grid-2">
          <Field label="Farm Name" value={form.farmName} onChange={(v) => setForm({ ...form, farmName: v })} />
          <Field label="Farming Type" value={form.farmingType} onChange={(v) => setForm({ ...form, farmingType: v })} />
        </div>
        <Field label="Farm Address" value={form.farmAddress} onChange={(v) => setForm({ ...form, farmAddress: v })} />
        <div className="grid grid-3">
          <Field label="Village" value={form.village} onChange={(v) => setForm({ ...form, village: v })} />
          <Field label="District" value={form.district} onChange={(v) => setForm({ ...form, district: v })} />
          <Field label="State" value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
        </div>
        <Field label="Pincode" value={form.pincode} onChange={(v) => setForm({ ...form, pincode: v })} />
        <div>
          <label className="field-label">Description</label>
          <textarea className="input" rows={4} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <input className="input" value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
