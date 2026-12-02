import api from './api';

export const getFarmerProfile = (id) => api.get(`/farmers/${id}`).then(r => r.data);
export const getFarmerProducts = (id, params) => api.get(`/farmers/${id}/products`, { params }).then(r => r.data);
export const getNearbyFarmers = (params) => api.get('/farmers/nearby', { params }).then(r => r.data);
export const searchFarmers = (params) => api.get('/farmers/search', { params }).then(r => r.data);

// Authenticated farmer-self endpoints
export const getMyFarmerProfile = () => api.get('/farmer/profile').then(r => r.data);
export const updateMyFarmerProfile = (data) => api.put('/farmer/profile', data).then(r => r.data);
export const uploadFarmerProfileImage = (file) => {
  const fd = new FormData();
  fd.append('image', file);
  return api.post('/farmer/profile/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
};
export const getFarmerDashboard = () => api.get('/farmer/dashboard').then(r => r.data);

export const createProduct = (data) => api.post('/farmer/products', data).then(r => r.data);
export const updateProduct = (id, data) => api.put(`/farmer/products/${id}`, data).then(r => r.data);
export const deleteProduct = (id) => api.delete(`/farmer/products/${id}`).then(r => r.data);
// Camera-only product photos (GPS + timestamp + single-use capture token)
export const getCaptureToken = () => api.get('/farmer/capture-token').then(r => r.data);
export const addCapturedImages = (id, captures) => {
  const fd = new FormData();
  captures.forEach((c, i) => fd.append('images', c.blob, `capture-${i}.jpg`));
  fd.append('meta', JSON.stringify(captures.map(c => ({
    token: c.token, latitude: c.latitude, longitude: c.longitude, accuracy: c.accuracy, capturedAt: c.capturedAt,
  }))));
  return api.post(`/farmer/products/${id}/captured-images`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
};
export const farmerPriceCheck = (data) => api.post('/farmer/ai/price-check', data).then(r => r.data);
export const getMyProducts = (params) => api.get('/farmer/products', { params }).then(r => r.data);

export const getMyFarmerOrders = (params) => api.get('/farmer/orders', { params }).then(r => r.data);
export const updateOrderStatus = (id, status) => api.put(`/farmer/orders/${id}/status`, { status }).then(r => r.data);

export const getFarmerConversations = () => api.get('/farmer/conversations').then(r => r.data);
export const getFarmerMessages = (id) => api.get(`/farmer/conversations/${id}/messages`).then(r => r.data);
export const sendFarmerMessage = (id, content) => api.post(`/farmer/conversations/${id}/messages`, { content }).then(r => r.data);

export const getFarmerNotifications = (params) => api.get('/farmer/notifications', { params }).then(r => r.data);
