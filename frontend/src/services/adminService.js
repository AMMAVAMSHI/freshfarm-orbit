import api from './api';

export const getAdminDashboard = () => api.get('/admin/dashboard').then(r => r.data);

export const getPendingFarmers = (params) => api.get('/admin/farmers/pending', { params }).then(r => r.data);
export const verifyFarmer = (id, action, remarks) => api.put(`/admin/farmers/${id}/verify`, { action, remarks }).then(r => r.data);

export const getUsers = (params) => api.get('/admin/users', { params }).then(r => r.data);
export const setUserStatus = (id, active) => api.put(`/admin/users/${id}/status`, { active }).then(r => r.data);

export const createCategory = (data) => api.post('/admin/categories', data).then(r => r.data);
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data).then(r => r.data);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`).then(r => r.data);

export const getAdminProducts = (params) => api.get('/admin/products', { params }).then(r => r.data);
export const setProductStatus = (id, status) => api.put(`/admin/products/${id}/status`, { status }).then(r => r.data);

export const getReports = (params) => api.get('/admin/reports', { params }).then(r => r.data);
export const resolveReport = (id, status, deactivateProduct) => api.put(`/admin/reports/${id}/resolve`, { status, deactivateProduct }).then(r => r.data);
