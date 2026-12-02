import React, { useState } from 'react';
import Icon from './Icon';

export default function SearchBar({ placeholder = 'Search products, farmers, locations...', onSearch, defaultValue = '' }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSearch(value); }} style={{ display: 'flex', gap: 8, position: 'relative' }}>
      <div style={{ position: 'relative', flex: 1 }}>
        <span style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', display: 'flex' }}><Icon name="search" size={17} /></span>
        <input className="input" style={{ paddingLeft: 40 }} placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} />
      </div>
      <button className="btn btn-primary" type="submit">Search</button>
    </form>
  );
}
