import api from './api';

export const teamService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/team', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/team/${id}`);
    return data;
  },
  updateRole: async (id, role) => {
    const { data } = await api.patch(`/team/${id}/role`, { role });
    return data;
  },
};

export const dashboardService = {
  getStats: async (params = {}) => {
    const { data } = await api.get('/dashboard/stats', { params });
    return data;
  },
  getAnalytics: async (params = {}) => {
    const { data } = await api.get('/dashboard/analytics', { params });
    return data;
  },
  getRecentIncidents: async (params = {}) => {
    const { data } = await api.get('/dashboard/recent-incidents', { params });
    return data;
  },
};

export const notificationService = {
  getAll: async () => {
    const { data } = await api.get('/notifications');
    return data;
  },
  markAsRead: async (id) => {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data;
  },
  markAllAsRead: async () => {
    const { data } = await api.patch('/notifications/read-all');
    return data;
  },
};
