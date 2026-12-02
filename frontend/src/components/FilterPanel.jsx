import React from 'react';
import Icon from './Icon';

export default function FilterPanel({ categories, filters, onChange }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  const hasFilters = Object.values(filters).some(v => v !== null && v !== undefined && v !== '');

  return (
    <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 18, position: 'sticky', top: 100 }}>
      <div className="flex-between">
        <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="filter" size={16} /> Filters</h4>
        {hasFilters && <button className="btn-ghost" style={{ fontSize: '0.76rem', padding: '4px 8px' }} onClick={() => onChange({})}>Clear</button>}
      </div>

      <div>
        <label className="field-label">Category</label>
        <select className="input" value={filters.categoryId || ''} onChange={(e) => set('categoryId', e.target.value || null)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div>
        <label className="field-label">Price Range (₹)</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" type="number" placeholder="Min" value={filters.minPrice || ''} onChange={(e) => set('minPrice', e.target.value || null)} />
          <input className="input" type="number" placeholder="Max" value={filters.maxPrice || ''} onChange={(e) => set('maxPrice', e.target.value || null)} />
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '10px 12px', background: filters.organic ? 'var(--color-primary-soft)' : 'var(--color-bg)', borderRadius: 12, transition: 'background var(--dur-fast) var(--ease-out)' }}>
        <input type="checkbox" checked={!!filters.organic} onChange={(e) => set('organic', e.target.checked || null)} />
        <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Organic only</span>
      </label>

      <div>
        <label className="field-label">Sort By</label>
        <select className="input" value={filters.sort || 'newest'} onChange={(e) => set('sort', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_low">Price: Low to High</option>
          <option value="price_high">Price: High to Low</option>
          <option value="popular">Most Popular</option>
          <option value="rating">Highest Rated</option>
          <option value="nearest">Nearest Farmer</option>
        </select>
      </div>
    </div>
  );
}
