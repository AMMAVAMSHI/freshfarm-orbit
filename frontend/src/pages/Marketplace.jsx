import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProductGroups, getCategories } from '../services/productService';
import GroupCard from '../components/GroupCard';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';

const SORTS = [
  ['popular', 'Most farmers'],
  ['price_low', 'Lowest price'],
  ['price_high', 'Highest price'],
  ['name', 'Name A-Z'],
];

/** Marketplace shows ONE card per product (Tomato, Onion, Rice...). Open a card to compare every farmer selling it. */
export default function Marketplace() {
  const [params, setParams] = useSearchParams();
  const [groups, setGroups] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState(params.get('keyword') || '');
  const [categoryId, setCategoryId] = useState(params.get('categoryId') || '');
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sort, setSort] = useState('popular');

  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);
  useEffect(() => {
    setLoading(true); setError('');
    getProductGroups({ keyword: keyword || undefined, categoryId: categoryId || undefined })
      .then(d => setGroups(Array.isArray(d) ? d : []))
      .catch((e) => { setGroups([]); setError(e.response?.data?.message || e.message || 'Could not load products'); })
      .finally(() => setLoading(false));
  }, [keyword, categoryId]);

  const shown = useMemo(() => {
    let list = groups.filter(g => !organicOnly || g.organicAvailable);
    const by = {
      popular: (a, b) => b.farmerCount - a.farmerCount || a.name.localeCompare(b.name),
      price_low: (a, b) => a.minPrice - b.minPrice,
      price_high: (a, b) => b.maxPrice - a.maxPrice,
      name: (a, b) => a.name.localeCompare(b.name),
    }[sort];
    return [...list].sort(by);
  }, [groups, organicOnly, sort]);

  const pickCategory = (id) => {
    setCategoryId(id);
    const next = new URLSearchParams(params);
    id ? next.set('categoryId', id) : next.delete('categoryId');
    setParams(next, { replace: true });
  };

  return (
    <div className="container" style={{ padding: '24px 24px 60px' }}>
      <p className="eyebrow">Marketplace</p>
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>Fresh produce, <span className="serif-accent" style={{ fontSize: '1.1em' }}>by product</span></h2>
          <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>Each product appears once. Open it to compare every verified farmer who sells it.</p>
        </div>
      </div>

      <div style={{ maxWidth: 620, marginBottom: 18 }}>
        <SearchBar defaultValue={keyword} placeholder="Search tomato, rice, turmeric..." onSearch={(v) => setKeyword(v)} />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 22 }}>
        <button className={`btn btn-sm ${!categoryId ? 'btn-primary' : 'btn-outline'}`} onClick={() => pickCategory('')}>All</button>
        {categories.map(c => (
          <button key={c.id} className={`btn btn-sm ${String(categoryId) === String(c.id) ? 'btn-primary' : 'btn-outline'}`} onClick={() => pickCategory(String(c.id))}>{c.name}</button>
        ))}
        <span style={{ flex: 1 }} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}>
          <input type="checkbox" checked={organicOnly} onChange={(e) => setOrganicOnly(e.target.checked)} /> Organic available
        </label>
        <select className="input" style={{ width: 170, minHeight: 38, padding: '6px 12px' }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {loading ? <LoadingSpinner label="Loading products..." /> : error ? (
        <div className="empty-state" style={{ color: 'var(--color-danger)' }}><Icon name="alert" size={30} /><p>Could not load products from the server: {error}</p><p style={{ fontSize: '0.8rem' }}>Check that the backend is running and look at its console for the error.</p></div>
      ) : shown.length === 0 ? (
        <div className="empty-state"><Icon name="search" size={30} /><p>No products found. Try a different search or category.</p></div>
      ) : (
        <>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.86rem', margin: '0 0 16px' }}>{shown.length} product{shown.length !== 1 ? 's' : ''}</p>
          <div className="grid-cards">
            {shown.map((g, i) => <div key={g.groupKey} className="animate-in" style={{ animationDelay: `${(i % 12) * 30}ms` }}><GroupCard group={g} /></div>)}
          </div>
        </>
      )}
    </div>
  );
}
