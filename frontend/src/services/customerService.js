import api from './api';

export const getMyProfile = () => api.get('/customer/profile').then(r => r.data);
export const updateMyProfile = (data) => api.put('/customer/profile', data).then(r => r.data);
export const uploadCustomerProfileImage = (file) => {
  const fd = new FormData();
  fd.append('image', file);
  return api.post('/customer/profile/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
};
export const getCustomerDashboard = () => api.get('/customer/dashboard').then(r => r.data);

export const getCart = () => api.get('/customer/cart').then(r => r.data);
export const addToCart = (productId, quantity) => api.post('/customer/cart', { productId, quantity }).then(r => r.data);
export const removeFromCart = (productId) => api.delete(`/customer/cart/${productId}`).then(r => r.data);

export const getWishlist = () => api.get('/customer/wishlist').then(r => r.data);
export const addToWishlist = (productId) => api.post(`/customer/wishlist/${productId}`).then(r => r.data);
export const removeFromWishlist = (productId) => api.delete(`/customer/wishlist/${productId}`).then(r => r.data);

export const placeOrder = (deliveryAddress) => api.post('/customer/orders', { deliveryAddress }).then(r => r.data);
export const getMyOrders = (params) => api.get('/customer/orders', { params }).then(r => r.data);
export const getOrder = (id) => api.get(`/customer/orders/${id}`).then(r => r.data);
export const cancelOrder = (id) => api.post(`/customer/orders/${id}/cancel`).then(r => r.data);

export const addReview = (data) => api.post('/customer/reviews', data).then(r => r.data);

export const startConversation = (farmerId, productId) => api.post('/customer/conversations', { farmerId, productId }).then(r => r.data);
export const getCustomerConversations = () => api.get('/customer/conversations').then(r => r.data);
export const getCustomerMessages = (id) => api.get(`/customer/conversations/${id}/messages`).then(r => r.data);
export const sendCustomerMessage = (id, content) => api.post(`/customer/conversations/${id}/messages`, { content }).then(r => r.data);

export const getCustomerNotifications = (params) => api.get('/customer/notifications', { params }).then(r => r.data);

export const reportProduct = (data) => api.post('/customer/reports', data).then(r => r.data);

export const aiChat = (message) => api.post('/customer/ai/chat', { message }).then(r => r.data);
