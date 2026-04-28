import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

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

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getCurrentUser: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const personnelApi = {
  getAll: (params) => api.get('/personnel', { params }),
  getById: (id) => api.get(`/personnel/${id}`),
  create: (data) => api.post('/personnel', data),
  update: (id, data) => api.put(`/personnel/${id}`, data),
  delete: (id) => api.delete(`/personnel/${id}`),
  getStats: () => api.get('/personnel/stats/summary'),
};

export const projectApi = {
  getAll: (params) => api.get('/projects', { params }),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  getStats: () => api.get('/projects/stats/summary'),
  getBudgetOverview: () => api.get('/projects/stats/budget-overview'),
  updateWarningThreshold: (projectId, data) => api.put(`/projects/${projectId}/warning-threshold`, data),
  checkBudgetWarnings: () => api.post('/projects/check-budget-warnings'),
  getProjectAchievements: (projectId) => api.get(`/projects/${projectId}/achievements`),
  getBudgetAllocations: (projectId) => api.get(`/projects/${projectId}/budget-allocations`),
  createBudgetAllocation: (projectId, data) => api.post(`/projects/${projectId}/budget-allocations`, data),
  updateBudgetAllocation: (projectId, allocationId, data) => api.put(`/projects/${projectId}/budget-allocations/${allocationId}`, data),
  deleteBudgetAllocation: (projectId, allocationId) => api.delete(`/projects/${projectId}/budget-allocations/${allocationId}`),
};

export const achievementApi = {
  getAll: (params) => api.get('/achievements', { params }),
  getById: (id) => api.get(`/achievements/${id}`),
  create: (data) => api.post('/achievements', data),
  update: (id, data) => api.put(`/achievements/${id}`, data),
  review: (id, data) => api.put(`/achievements/${id}/review`, data),
  delete: (id) => api.delete(`/achievements/${id}`),
  getStats: () => api.get('/achievements/stats/summary'),
  getPersonnelStats: (personnelId, params) => api.get(`/achievements/stats/personnel/${personnelId}`, { params }),
};

export const equipmentApi = {
  getAll: (params) => api.get('/equipment', { params }),
  getById: (id) => api.get(`/equipment/${id}`),
  create: (data) => api.post('/equipment', data),
  update: (id, data) => api.put(`/equipment/${id}`, data),
  borrow: (id, data) => api.post(`/equipment/${id}/borrow`, data),
  return: (id, data) => api.post(`/equipment/${id}/return`, data),
  addMaintenance: (id, data) => api.post(`/equipment/${id}/maintenance`, data),
  applyScrap: (id, data) => api.post(`/equipment/${id}/apply-scrap`, data),
  approveScrap: (id, data) => api.put(`/equipment/${id}/approve-scrap`, data),
  getPendingScrapApplications: (params) => api.get('/equipment/scrap-applications/pending', { params }),
  scrap: (id, data) => api.post(`/equipment/${id}/scrap`, data),
  delete: (id) => api.delete(`/equipment/${id}`),
  getStats: () => api.get('/equipment/stats/summary'),
};

export const noticeApi = {
  getAll: (params) => api.get('/notices', { params }),
  getLatest: (params) => api.get('/notices/latest', { params }),
  getById: (id) => api.get(`/notices/${id}`),
  create: (data) => api.post('/notices', data),
  update: (id, data) => api.put(`/notices/${id}`, data),
  publish: (id) => api.put(`/notices/${id}/publish`),
  delete: (id) => api.delete(`/notices/${id}`),
  getStats: () => api.get('/notices/stats/summary'),
};

export default api;