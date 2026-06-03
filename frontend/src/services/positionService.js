import api from '../api/axios';

export const positionService = {
  getAll: async () => {
    const response = await api.get('/positions');
    return response.data && response.data.data ? response.data.data : response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/positions/${id}`);
    return response.data && response.data.data ? response.data.data : response.data;
  },

  create: async (data) => {
    const response = await api.post('/positions', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/positions/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/positions/${id}`);
    return response.data;
  }
};
