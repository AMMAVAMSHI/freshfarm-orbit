import React from 'react';

export default function LoadingSpinner({ label }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '64px 0' }}>
      <div className="spinner" />
      {label && <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>{label}</p>}
    </div>
  );
}
