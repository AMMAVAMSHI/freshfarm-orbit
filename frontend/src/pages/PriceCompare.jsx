import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductGroups, getGroupPriceCompare } from '../services/productService';
import Icon from '../components/Icon';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/format';

const VERDICT = {
  BELOW_MARKET: { label: 'Below market', cls: 'badge-verified' },
  FAIR: { label: 'Fair price', cls: 'badge-verified' },
  ABOVE_MARKET: { label: 'Above market', cls: 'badge-warning' },
};

/** Customer tool: pick a product, see the market range (AI) and every farmer's price measured against it. */
export default function PriceCompare() {
  const [groups, setGroups] = useState([]);
  const [groupKey, setGroupKey] = useState('');
  const [region, setRegion] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [quoted, setQuoted] = useState('');

  useEffect(() => { getProductGroups().then(g => setGroups(Array.isArray(g) ? g : [])).catch(() => {}); }, []);

  const run = async () => {
    if (!groupKey) return;
    setLoading(true); setError(''); setResult(null);
    try { setResult(await getGroupPriceCompare(groupKey, region ? { location: region } : undefined)); }
    catch (e) { setError(e.response?.data?.message || 'Could not compare prices right now.'); }
    finally { setLoading(false); }
  };

  const reference = useMemo(() => {
    if (!result) return null;
    return result.marketMin != null ? (Number(result.marketMin) + Number(result.marketMax)) / 2 : Number(result.platformAvg);
  }, [result]);

  const quotedVerdict = useMemo(() => {
    if (!reference || !quoted || Number(quoted) <= 0) return null;
    const diff = ((Number(quoted) - reference) / reference) * 100;
    return { diff: Math.round(diff * 10) / 10, key: diff < -10 ? 'BELOW_MARKET' : diff > 10 ? 'ABOVE_MARKET' : 'FAIR' };
  }, [reference, quoted]);

  return (
    <div className="container" style={{ padding: '24px 24px 60px', maxWidth: 980 }}>
      <p className="eyebrow">Price compare</p>
      <h2>Market price vs <span className="serif-accent" style={{ fontSize: '1.1em' }}>farmer price</span></h2>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: 640 }}>
        Pick a product to see the typical market range (AI estimate) next to what each farmer on FreshFarm Orbit is charging.
      </p>

      <div className="card" style={{ padding: 20, marginTop: 20, display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', alignItems: 'end' }}>
        <div>
          <label className="field-label">Product</label>
          <select className="input" value={groupKey} onChange={(e) => setGroupKey(e.target.value)}>
            <option value="">Select a product</option>
            {groups.map(g => <option key={g.groupKey} value={g.groupKey}>{g.name} ({g.farmerCount} farmer{g.farmerCount !== 1 ? 's' : ''})</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Your region (optional)</label>
          <input className="input" placeholder="e.g. Hyderabad, Telangana" value={region} onChange={(e) => setRegion(e.target.value)} />
        </div>
        <button className="btn btn-primary" disabled={!groupKey || loading} onClick={run}><Icon name="scale" size={16} /> {loading ? 'Comparing...' : 'Compare prices'}</button>
      </div>

      {loading && <LoadingSpinner label="Asking the AI for the market range..." />}
      {error && <div className="empty-state" style={{ marginTop: 20, color: 'var(--color-danger)' }}>{error}</div>}

      {result && (
        <div style={{ marginTop: 24, display: 'grid', gap: 20 }}>
          <div style={{ background: 'var(--color-primary-darker)', color: '#fff', borderRadius: 22, padding: 24, display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p className="eyebrow" style={{ color: 'var(--color-lime)' }}>{result.name} &middot; per {result.unit}</p>
              {result.marketMin != null ? (
                <>
                  <div style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.03em' }}>{formatCurrency(result.marketMin)} &ndash; {formatCurrency(result.marketMax)}</div>
                  <div style={{ opacity: 0.75, fontSize: '0.84rem' }}>Estimated market range{result.marketBasis ? ` (${result.marketBasis})` : ''}</div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>Market estimate unavailable</div>
                  <div style={{ opacity: 0.75, fontSize: '0.84rem' }}>AI is not enabled on the server, so only farmer prices are compared.</div>
                </>
              )}
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[['Lowest', result.platformMin], ['Average', result.platformAvg], ['Highest', result.platformMax]].map(([l, v]) => (
                <div key={l} className="glass" style={{ padding: '10px 16px', minWidth: 96 }}>
                  <div style={{ fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.75 }}>Farmers: {l}</div>
                  <strong style={{ fontSize: '1.2rem' }}>{formatCurrency(v)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 18, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <strong style={{ color: 'var(--color-ink)' }}>Got a price quote elsewhere?</strong>
            <input className="input" type="number" min="0" style={{ width: 140 }} placeholder={`Price per ${result.unit}`} value={quoted} onChange={(e) => setQuoted(e.target.value)} />
            {quotedVerdict && <span className={`badge ${VERDICT[quotedVerdict.key].cls}`}>{VERDICT[quotedVerdict.key].label} ({quotedVerdict.diff > 0 ? '+' : ''}{quotedVerdict.diff}%)</span>}
          </div>

          <div className="card" style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Farmer</th><th>Price</th><th>Vs {result.marketMin != null ? 'market' : 'average'}</th><th>Verdict</th><th /></tr></thead>
              <tbody>
                {result.listings.map(l => {
                  const v = VERDICT[l.verdict] || VERDICT.FAIR;
                  return (
                    <tr key={l.productId}>
                      <td><strong style={{ color: 'var(--color-ink)' }}>{l.farmName}</strong><div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>{l.location}{l.organic ? ' \u00b7 Organic' : ''}</div></td>
                      <td style={{ fontWeight: 650 }}>{formatCurrency(l.price)}/{result.unit}</td>
                      <td style={{ color: l.differencePercent > 10 ? 'var(--color-warning)' : 'var(--color-success)', fontWeight: 650 }}>{l.differencePercent > 0 ? '+' : ''}{l.differencePercent}%</td>
                      <td><span className={`badge ${v.cls}`}>{v.label}</span></td>
                      <td style={{ textAlign: 'right' }}><Link to={`/products/${l.productId}`} className="btn btn-outline btn-sm">View</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {result.disclaimer && <p style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', display: 'flex', gap: 6 }}><Icon name="info" size={14} style={{ marginTop: 2 }} />{result.disclaimer}</p>}
        </div>
      )}
    </div>
  );
}
