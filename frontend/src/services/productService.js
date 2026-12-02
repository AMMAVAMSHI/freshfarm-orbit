import api from './api';

export const searchProducts = (params) => api.get('/products', { params }).then(r => r.data);
export const getProduct = (id) => api.get(`/products/${id}`).then(r => r.data);
export const getRecommended = (params) => api.get('/products/recommended', { params }).then(r => r.data);
export const getCategories = () => api.get('/categories').then(r => r.data);
export const getProductReviews = (productId, params) => api.get(`/products/${productId}/reviews`, { params }).then(r => r.data);
export const priceComparison = (params) => api.get('/price-comparison', { params }).then(r => r.data);

// Grouped marketplace: one entry per product name, with every farmer's listing behind it
export const getProductGroups = (params) => api.get('/products/groups', { params }).then(r => r.data);
export const getProductGroup = (groupKey, params) => api.get(`/products/groups/${encodeURIComponent(groupKey)}`, { params }).then(r => r.data);
export const getPriceInsight = (productId) => api.get(`/products/${productId}/price-insight`).then(r => r.data);
export const getGroupPriceCompare = (groupKey, params) => api.get(`/products/groups/${encodeURIComponent(groupKey)}/price-compare`, { params }).then(r => r.data);
