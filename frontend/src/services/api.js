import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // AI answers can take a while
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ffo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 = missing / expired / invalid token. (A wrong email/password at login is also 401, so leave that alone.)
    const url = error.config?.url || '';
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
    if (error.response && error.response.status === 401 && !isAuthCall) {
      const hadSession = !!localStorage.getItem('ffo_token');
      localStorage.removeItem('ffo_token');
      localStorage.removeItem('ffo_user');
      if (hadSession && !window.location.pathname.startsWith('/login')) {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
