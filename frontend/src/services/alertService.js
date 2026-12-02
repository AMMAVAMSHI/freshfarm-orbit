import api from './api';

export const getNotifications = (params) => api.get('/notifications', { params }).then(r => r.data);
export const getUnreadCounts = () => api.get('/notifications/unread-count').then(r => r.data);
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`).then(r => r.data);
export const markAllNotificationsRead = () => api.put('/notifications/read-all').then(r => r.data);
