import React, { useEffect, useState } from 'react';
import Icon from './Icon';
import { formatCurrency } from '../utils/format';
import { getPriceInsight } from '../services/productService';

const VERDICT = {
  BELOW_MARKET: { label: 'Below market', cls: 'badge-verified', note: 'Good value compared with the market.' },
  FAIR: { label: 'Fair price', cls: 'badge-verified', note: 'In line with the market.' },
  ABOVE_MARKET: { label: 'Above market', cls: 'badge-warning', note: 'Higher than the usual market range.' },
  UNKNOWN: { label: 'Not enough data', cls: 'badge-neutral', note: '' },
};

/** Visual range bar: where the listed price sits inside a low-high band. */
function RangeBar({ low, high, value, label }) {
  const lo = Math.min(low, value), hi = Math.max(high, value);
  const span = hi - lo || 1;
  const pos = (v) => `${((v - lo) / span) * 100}%`;
  return (
    <div style={{ marginTop: 10 }}>
      <div className="flex-between" style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>
        <span>{label}</span><span>{formatCurrency(low)} &ndash; {formatCurrency(high)}</span>
      </div>
      <div style={{ position: 'relative', height: 8, borderRadius: 4, background: 'var(--color-primary-soft)' }}>
        <div style={{ position: 'absolute', left: pos(low), width: `calc(${pos(high)} - ${pos(low)})`, height: '100%', borderRadius: 4, background: 'var(--color-primary-light)' }} />
        <div title="Listed price" style={{ position: 'absolute', left: pos(value), top: -4, width: 16, height: 16, marginLeft: -8, borderRadius: '50%', background: 'var(--color-primary)', border: '3px solid #fff', boxShadow: 'var(--shadow-sm)' }} />
      </div>
    </div>
  );
}

/**
 * Renders a PriceInsightDTO. Pass `productId` to load it, or `data` when the caller
 * already has the result (farmer price check). Pass neither (with `loading`) for a spinner.
 */
export default function PriceInsightCard({ productId, data: given, compact, loading }) {
  const [data, setData] = useState(given || null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (given) { setData(given); return undefined; }
    if (!productId) return undefined;
    let live = true;
    setData(null); setError(false);
    getPriceInsight(productId).then(d => live && setData(d)).catch(() => live && setError(true));
    return () => { live = false; };
  }, [productId, given]);

  if (error) return <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Price comparison is unavailable right now.</p>;
  if (!data || loading) return <div style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}><div className="spinner" /> Comparing with the market...</div>;

  const v = VERDICT[data.verdict] || VERDICT.UNKNOWN;
  const price = Number(data.listedPrice);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span className={`badge ${v.cls}`}>{v.label}</span>
        {data.differencePercent != null && (
          <span style={{ fontSize: '0.82rem', fontWeight: 650, color: 'var(--color-ink)' }}>
            {data.differencePercent > 0 ? '+' : ''}{data.differencePercent}% vs {data.source === 'AI_ESTIMATE' ? 'market' : 'other farmers'}
          </span>
        )}
      </div>
      <p style={{ margin: '8px 0 0', fontSize: '0.88rem', color: 'var(--color-text)' }}>{data.summary}</p>

      {data.marketMin != null && <RangeBar low={Number(data.marketMin)} high={Number(data.marketMax)} value={price} label={`Market range${data.marketBasis ? ` (${data.marketBasis})` : ''}`} />}
      {data.platformListings > 0 && <RangeBar low={Number(data.platformMin)} high={Number(data.platformMax)} value={price} label={`Other farmers here (${data.platformListings})`} />}

      {!compact && data.disclaimer && (
        <p style={{ margin: '12px 0 0', fontSize: '0.72rem', color: 'var(--color-text-muted)', display: 'flex', gap: 6 }}>
          <Icon name="info" size={13} style={{ marginTop: 2 }} /> {data.disclaimer}
        </p>
      )}
    </div>
  );
}
