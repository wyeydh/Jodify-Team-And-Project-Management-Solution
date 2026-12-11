import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('Jodify_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('Jodify_token');
      localStorage.removeItem('Jodify_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (data) => api.post('/auth/login', data),
  googleLogin: (data) => api.post('/auth/google', data),
  microsoftLogin: (data) => api.post('/auth/microsoft', data),
  linkProvider: (data) => api.post('/auth/link-provider', data),
  register: (data) => api.post('/auth/register', data),
  registrationStatus: () => api.get('/auth/registration-status'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: (id) => api.delete(`/users/${id}`),
  delete: (id) => api.delete(`/users/${id}`),
};

export const departmentService = {
  getAll: () => api.get('/departments'),
  getById: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  remove: (id) => api.delete(`/departments/${id}`),
  delete: (id) => api.delete(`/departments/${id}`),
};

export const teamService = {
  getAll: () => api.get('/teams'),
  getById: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  remove: (id) => api.delete(`/teams/${id}`),
  delete: (id) => api.delete(`/teams/${id}`),
  addMember: (teamId, data) => api.post(`/teams/${teamId}/members`, typeof data === 'string' ? { user_id: data } : data),
  removeMember: (teamId, userId) => api.delete(`/teams/${teamId}/members/${userId}`),
  getMyTeam: () => api.get('/teams/my-team'),
};

export const projectService = {
  getAll: (params) => api.get('/projects', { params }),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  remove: (id) => api.delete(`/projects/${id}`),
  delete: (id) => api.delete(`/projects/${id}`),
  addMember: (projectId, data) => api.post(`/projects/${projectId}/members`, data),
  removeMember: (projectId, userId) => api.delete(`/projects/${projectId}/members/${userId}`),
};

export const taskService = {
  getAll: (params) => api.get('/tasks', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
  delete: (id) => api.delete(`/tasks/${id}`),
  addComment: (taskId, data) => api.post(`/tasks/${taskId}/comments`, data),
  updateStatus: (taskId, data) => api.patch(`/tasks/${taskId}/status`, data),
};

export const attendanceService = {
  checkIn: () => api.post('/attendance/check-in'),
  checkOut: () => api.post('/attendance/check-out'),
  getToday: () => api.get('/attendance/today'),
  getMy: (params) => api.get('/attendance/my', { params }),
  getAll: (params) => api.get('/attendance', { params }),
};

export const leaveService = {
  create: (data) => api.post('/leaves', data),
  getMyLeaves: () => api.get('/leaves/my'),
  getAll: (params) => api.get('/leaves', { params }),
  review: (id, data) => api.patch(`/leaves/${id}/review`, data),
  approve: (id) => api.patch(`/leaves/${id}/review`, { status: 'approved' }),
  reject: (id) => api.patch(`/leaves/${id}/review`, { status: 'rejected' }),
};

export const dashboardService = {
  getStats: (params) => api.get('/dashboard/stats', { params }),
  getNotifications: () => api.get('/dashboard/notifications'),
  markRead: (id) => api.patch(`/dashboard/notifications/${id}/read`),
  markAllRead: () => api.patch('/dashboard/notifications/read-all'),
  getActivities: () => api.get('/dashboard/activities'),
};

export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/mark', { is_read: true }),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export default api;
