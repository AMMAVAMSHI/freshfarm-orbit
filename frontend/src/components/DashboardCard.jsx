import React from 'react';
import { Glyph } from './Icon';

export default function DashboardCard({ label, value, icon, accent }) {
  return (
    <div className="card card-interactive" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{
        width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: accent || 'var(--color-primary-soft)', color: 'var(--color-primary)', flexShrink: 0
      }}>
        <Glyph name={icon} size={22} />
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--color-text-muted)', fontWeight: 600, letterSpacing: '0.02em' }}>{label}</p>
        <strong style={{ fontSize: '1.5rem', letterSpacing: '-0.02em', color: 'var(--color-ink)' }}>{value}</strong>
      </div>
    </div>
  );
}
