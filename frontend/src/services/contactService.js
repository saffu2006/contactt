import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  checkAdmin: () => api.get('/auth/check-admin'),
};

export const messageService = {
  getInbox: () => api.get('/messages/inbox'),
  getSent: () => api.get('/messages/sent'),
  getUnreadCount: () => api.get('/messages/unread-count'),
  send: (data) => api.post('/messages', data),
  markRead: (id) => api.patch(`/messages/${id}/read`),
  delete: (id) => api.delete(`/messages/${id}`),
};

export const bookmarkService = {
  getAll: (params) => api.get('/bookmarks', { params }),
  browse: (params) => api.get('/bookmarks/browse', { params }),
  add: (contactId) => api.post(`/bookmarks/${contactId}`),
  remove: (contactId) => api.delete(`/bookmarks/${contactId}`),
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  getContacts: (params) => api.get('/admin/contacts', { params }),
  deleteContact: (id) => api.delete(`/admin/contacts/${id}`),
};

export const contactService = {
  getAll: (params) => api.get('/contacts', { params }),
  getOne: (id) => api.get(`/contacts/${id}`),
  create: (data) => api.post('/contacts', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/contacts/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/contacts/${id}`),
  toggleFavorite: (id) => api.patch(`/contacts/favorite/${id}`),
  getStats: () => api.get('/contacts/stats'),
};
