import { apiClient } from './apiClient.js';

export const orderApi = {
  createOrder: async (data) => {
    const res = await apiClient.post('/orders', data);
    return res.data;
  },
  getOrders: async (params = {}) => {
    const res = await apiClient.get('/orders', { params });
    return res.data;
  },
  getOrderById: async (id) => {
    const res = await apiClient.get(`/orders/${id}`);
    return res.data;
  },
  getDashboardSummary: async () => {
    const res = await apiClient.get('/dashboard/summary');
    return res.data;
  }
};
