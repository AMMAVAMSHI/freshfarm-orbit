import api from './api';

export const registerCustomer = (data) => api.post('/auth/register/customer', data).then(r => r.data);
export const registerFarmer = (data) => api.post('/auth/register/farmer', data).then(r => r.data);
export const login = (data) => api.post('/auth/login', data).then(r => r.data);
export const changePassword = (data) => api.post('/auth/change-password', data).then(r => r.data);
