import axios from 'axios';

// Prefer env vars; fallback to localhost
const RAW_BASE = process.env.REACT_APP_API_URL || process.env.REACT_APP_API_BASE || 'http://localhost:8080/';
const API_BASE_URL = RAW_BASE.endsWith('/') ? `${RAW_BASE}api` : `${RAW_BASE}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  validateToken: () => api.get('/auth/validate'),
  changePassword: (passwordData) => api.post('/auth/change-password', passwordData),
};

// User APIs
export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (user) => api.post('/users/addUser', user),
  update: (id, user) => api.put(`/users/${id}`, user),
  delete: (id) => api.delete(`/users/${id}`),
  getByEmail: (email) => api.get('/users/byEmail', { params: { email } }),
  getByUsername: (username) => api.get('/users/byUsername', { params: { username } }),
  updateLastLogin: (id) => api.put(`/users/${id}/last-login`),
};

// Conversation APIs
export const conversationAPI = {
  getAll: (params) => api.get('/conversations', { params }),
  getById: (id) => api.get(`/conversations/${id}`),
  create: (conversation) => api.post('/conversations', conversation),
  update: (id, conversation) => api.put(`/conversations/${id}`, conversation),
  delete: (id) => api.delete(`/conversations/${id}`),
  getByUser: (userId, params) => api.get(`/conversations/user/${userId}`, { params }),
  getPublic: (params) => api.get('/conversations/public', { params }),
  getUserCount: (userId) => api.get(`/conversations/user/${userId}/count`),
};

// Message APIs
export const messageAPI = {
  getAll: (params) => api.get('/messages', { params }),
  getById: (id) => api.get(`/messages/${id}`),
  create: (message) => api.post('/messages', message),
  update: (id, message) => api.put(`/messages/${id}`, message),
  delete: (id) => api.delete(`/messages/${id}`),
  getByConversation: (conversationId) => api.get(`/messages/conversation/${conversationId}`),
  getByConversationPaginated: (conversationId, params) => 
    api.get(`/messages/conversation/${conversationId}/paginated`, { params }),
  getByUser: (userId, params) => api.get(`/messages/user/${userId}`, { params }),
  getCount: (conversationId) => api.get(`/messages/conversation/${conversationId}/count`),
  sendChat: (data) => api.post('/messages/chat', data),
};

// Prompt APIs
export const promptAPI = {
  getAll: (params) => api.get('/prompts', { params }),
  getById: (id) => api.get(`/prompts/${id}`),
  create: (prompt) => api.post('/prompts', prompt),
  update: (id, prompt) => api.put(`/prompts/${id}`, prompt),
  delete: (id) => api.delete(`/prompts/${id}`),
  getByUser: (userId, params) => api.get(`/prompts/user/${userId}`, { params }),
  getPublic: (params) => api.get('/prompts/public', { params }),
  getTop: () => api.get('/prompts/top'),
  incrementUsage: (id) => api.put(`/prompts/${id}/increment-usage`),
};

// AI Model APIs
export const aiModelAPI = {
  getAll: () => api.get('/ai-models'),
  getById: (id) => api.get(`/ai-models/${id}`),
  create: (model) => api.post('/ai-models', model),
  update: (id, model) => api.put(`/ai-models/${id}`, model),
  delete: (id) => api.delete(`/ai-models/${id}`),
  getActive: () => api.get('/ai-models/active'),
  getByName: (name) => api.get(`/ai-models/by-name/${name}`),
  getByProvider: (provider) => api.get(`/ai-models/by-provider/${provider}`),
};

// Analytics APIs
export const analyticsAPI = {
  getOverall: () => api.get('/analytics/overall'),
  getByUser: (userId) => api.get(`/analytics/user/${userId}`),
  getByConversation: (conversationId) => api.get(`/analytics/conversation/${conversationId}`),
  create: (analytics) => api.post('/analytics', analytics),
  update: (id, analytics) => api.put(`/analytics/${id}`, analytics),
};

// Notification APIs
export const notificationAPI = {
  getByUser: (userId, params) => api.get(`/notifications/user/${userId}`, { params }),
  getUnread: (userId) => api.get(`/notifications/user/${userId}/unread`),
  getUnreadCount: (userId) => api.get(`/notifications/user/${userId}/unread-count`),
  create: (notification) => api.post('/notifications', notification),
  markAsRead: (id) => api.put(`/notifications/${id}/mark-read`),
  markAllAsRead: (userId) => api.put(`/notifications/user/${userId}/mark-all-read`),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  activateUser: (userId) => api.put(`/admin/users/${userId}/activate`),
  deactivateUser: (userId) => api.put(`/admin/users/${userId}/deactivate`),
  updateUserRole: (userId, roleData) => api.put(`/admin/users/${userId}/role`, roleData),
  updateUserSubscription: (userId, subscriptionData) => 
    api.put(`/admin/users/${userId}/subscription`, subscriptionData),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  getSystemHealth: () => api.get('/admin/system-health'),
};

// Search APIs
export const searchAPI = {
  global: (query, params) => api.get('/search', { params: { query, ...params } }),
  conversations: (query, params) => api.get('/search/conversations', { params: { query, ...params } }),
  prompts: (query, params) => api.get('/search/prompts', { params: { query, ...params } }),
};

export default api;
