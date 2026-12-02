import React, { useEffect, useState } from 'react';
import { getCategories } from '../services/productService';
import PriceCheckPanel from './PriceCheckPanel';

const UNITS = ['kg', 'gram', 'litre', 'dozen', 'piece', 'box'];

export default function ProductForm({ initial, onSubmit, submitLabel, imagesSlot }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initial || {
    name: '', description: '', categoryId: '', price: '', unit: 'kg',
    minOrderQuantity: 1, availableStock: '', cultivationDate: '', harvestDate: '',
    expiryDate: '', storageMethod: '', farmingMethod: '', organic: false, location: ''
  });

  useEffect(() => { getCategories().then(setCategories); }, []);

  const set = (key, value) => setForm({ ...form, [key]: value });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Field label="Product Name" value={form.name} onChange={(v) => set('name', v)} required />
      <div>
        <label className="field-label">Description</label>
        <textarea className="input" rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
      </div>

      <div className="grid grid-2">
        <div>
          <label className="field-label">Category *</label>
          <select className="input" required value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Unit *</label>
          <select className="input" required value={form.unit} onChange={(e) => set('unit', e.target.value)}>
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-3">
        <Field label="Price (₹)" type="number" value={form.price} onChange={(v) => set('price', v)} required />
        <Field label="Available Stock" type="number" value={form.availableStock} onChange={(v) => set('availableStock', v)} required />
        <Field label="Min Order Quantity" type="number" value={form.minOrderQuantity} onChange={(v) => set('minOrderQuantity', v)} />
      </div>

      <PriceCheckPanel form={form} />

      <div className="grid grid-3">
        <Field label="Cultivation Date" type="date" value={form.cultivationDate} onChange={(v) => set('cultivationDate', v)} />
        <Field label="Harvest Date" type="date" value={form.harvestDate} onChange={(v) => set('harvestDate', v)} />
        <Field label="Expiry Date" type="date" value={form.expiryDate} onChange={(v) => set('expiryDate', v)} />
      </div>

      <div className="grid grid-2">
        <Field label="Storage Method" value={form.storageMethod} onChange={(v) => set('storageMethod', v)} placeholder="e.g. Cool and dry place" />
        <Field label="Farming Method" value={form.farmingMethod} onChange={(v) => set('farmingMethod', v)} placeholder="e.g. Organic, Natural" />
      </div>

      <Field label="Location" value={form.location} onChange={(v) => set('location', v)} placeholder="e.g. Shamshabad, Telangana" />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input type="checkbox" id="organic" checked={!!form.organic} onChange={(e) => set('organic', e.target.checked)} />
        <label htmlFor="organic">This product is organic</label>
      </div>

      {imagesSlot}

      <button className="btn btn-primary" type="submit">{submitLabel}</button>
    </form>
  );
}

function Field({ label, value, onChange, type = 'text', required = false, placeholder }) {
  return (
    <div>
      <label className="field-label">{label}{required && ' *'}</label>
      <input className="input" type={type} value={value ?? ''} required={required} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
