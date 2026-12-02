import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as farmerService from '../services/farmerService';
import { getProduct } from '../services/productService';
import ProductForm from './ProductForm';
import CameraCapture from '../components/CameraCapture';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const [initial, setInitial] = useState(null);
  const { user } = useAuth();
  const [captures, setCaptures] = useState([]);
  const [existing, setExisting] = useState(0);

  useEffect(() => {
    getProduct(id).then(p => { setExisting((p.images || []).length); setInitial({
      name: p.name, description: p.description, categoryId: p.categoryId, price: p.price,
      unit: p.unit, minOrderQuantity: p.minOrderQuantity, availableStock: p.availableStock,
      cultivationDate: p.cultivationDate || '', harvestDate: p.harvestDate || '', expiryDate: p.expiryDate || '',
      storageMethod: p.storageMethod, farmingMethod: p.farmingMethod, organic: p.organic, location: p.location,
    }); });
  }, [id]);

  const handleSubmit = async (form) => {
    try {
      await farmerService.updateProduct(id, {
        ...form,
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        availableStock: Number(form.availableStock),
        minOrderQuantity: Number(form.minOrderQuantity) || 1,
        cultivationDate: form.cultivationDate || null,
        harvestDate: form.harvestDate || null,
        expiryDate: form.expiryDate || null,
      });
      if (captures.length > 0) {
        await farmerService.addCapturedImages(id, captures);
      }
      notify.success('Product updated');
      navigate('/farmer/products');
    } catch (err) {
      notify.error(err.response?.data?.message || 'Could not update product');
    }
  };

  if (!initial) return <LoadingSpinner label="Loading product..." />;

  return (
    <div className="container" style={{ padding: '32px 24px 60px', maxWidth: 720 }}>
      <h2>Edit Product</h2>
      <div className="card" style={{ padding: 24, marginTop: 20 }}>
        <ProductForm
          initial={initial}
          submitLabel="Save Changes"
          onSubmit={handleSubmit}
          imagesSlot={<CameraCapture value={captures} onChange={setCaptures} farmName={user?.name} max={Math.max(0, 6 - existing)} />}
        />
      </div>
    </div>
  );
}
