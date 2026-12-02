import React, { useState } from 'react';
import Icon from '../components/Icon';
import PriceInsightCard from '../components/PriceInsightCard';
import * as farmerService from '../services/farmerService';

/** Lets a farmer ask the AI how their price compares with the market BEFORE they list it. */
export default function PriceCheckPanel({ form }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const canCheck = form.name && form.price && Number(form.price) > 0;

  const run = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      setResult(await farmerService.farmerPriceCheck({ name: form.name, price: Number(form.price), unit: form.unit, location: form.location }));
    } catch (e) {
      setError(e.response?.data?.message || 'Price check is unavailable right now.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ background: 'var(--color-primary-tint)', border: '1px solid var(--color-border)', borderRadius: 16, padding: 16 }}>
      <div className="flex-between" style={{ gap: 12, flexWrap: 'wrap' }}>
        <div>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-ink)' }}><Icon name="scale" size={17} /> AI price check</strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Compare your price with the market and with other farmers.</span>
        </div>
        <button type="button" className="btn btn-primary btn-sm" disabled={!canCheck || loading} onClick={run}>{loading ? 'Checking...' : 'Check my price'}</button>
      </div>
      {!canCheck && <p style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', margin: '10px 0 0' }}>Enter the product name and price first.</p>}
      {error && <p style={{ color: 'var(--color-danger)', fontSize: '0.82rem', margin: '10px 0 0' }}>{error}</p>}
      {(loading || result) && <div style={{ marginTop: 14 }}><PriceInsightCard data={result} loading={loading} /></div>}
    </div>
  );
}
