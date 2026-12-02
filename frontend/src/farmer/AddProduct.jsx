import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as farmerService from '../services/farmerService';
import ProductForm from './ProductForm';
import CameraCapture from '../components/CameraCapture';
import { useNotify } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

export default function AddProduct() {
  const navigate = useNavigate();
  const notify = useNotify();
  const { user } = useAuth();
  const [captures, setCaptures] = useState([]);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (form) => {
    if (captures.length === 0) { notify.error('Capture at least one live product photo with the camera.'); return; }
    setSaving(true);
    let product;
    try {
      product = await farmerService.createProduct({
        ...form,
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        availableStock: Number(form.availableStock),
        minOrderQuantity: Number(form.minOrderQuantity) || 1,
        cultivationDate: form.cultivationDate || null,
        harvestDate: form.harvestDate || null,
        expiryDate: form.expiryDate || null,
      });
    } catch (err) {
      notify.error(err.response?.data?.message || 'Could not create product');
      setSaving(false);
      return;
    }
    try {
      await farmerService.addCapturedImages(product.id, captures);
      notify.success('Product listed with live-verified photos');
      navigate('/farmer/products');
    } catch (err) {
      // The listing exists but has no verified photo yet: send the farmer to fix it instead of losing their work
      notify.error((err.response?.data?.message || 'Photo verification failed') + '. Your product was saved; add the photos again from Edit.');
      navigate(`/farmer/products/${product.id}/edit`);
    } finally { setSaving(false); }
  };

  return (
    <div className="container" style={{ padding: '32px 24px 60px', maxWidth: 760 }}>
      <p className="eyebrow">New listing</p>
      <h2>Add a product</h2>
      <div className="card" style={{ padding: 26, marginTop: 20 }}>
        <ProductForm
          submitLabel={saving ? 'Saving...' : 'Create Product'}
          onSubmit={handleSubmit}
          imagesSlot={<CameraCapture value={captures} onChange={setCaptures} farmName={user?.name} />}
        />
      </div>
    </div>
  );
}
