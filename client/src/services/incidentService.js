import api from './api';

export const incidentService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/incidents', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/incidents/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/incidents', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/incidents/${id}`, payload);
    return data;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/incidents/${id}/status`, { status });
    return data;
  },
  assign: async (id, assignedTo) => {
    const { data } = await api.patch(`/incidents/${id}/assign`, { assignedTo });
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/incidents/${id}`);
    return data;
  },
  getComments: async (id) => {
    const { data } = await api.get(`/incidents/${id}/comments`);
    return data;
  },
  addComment: async (id, message) => {
    const { data } = await api.post(`/incidents/${id}/comments`, { message });
    return data;
  },
};
