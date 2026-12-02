import React from 'react';

export default function RatingStars({ value = 0, size = 14 }) {
  const rounded = Math.round(value);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ color: '#c98a10', fontSize: size, letterSpacing: 1 }}>
        {'★'.repeat(rounded)}<span style={{ color: 'var(--color-border-strong)' }}>{'★'.repeat(5 - rounded)}</span>
      </span>
      <span style={{ color: 'var(--color-text-muted)', fontSize: size - 2, fontWeight: 600 }}>
        {value ? value.toFixed(1) : 'New'}
      </span>
    </span>
  );
}
