import { apiClient } from './apiClient.js';

export const customerApi = {
  getCustomers: async (params = {}) => {
    const res = await apiClient.get('/customers', { params });
    return res.data;
  },
  getCustomerById: async (id) => {
    const res = await apiClient.get(`/customers/${id}`);
    return res.data;
  },
  createCustomer: async (data) => {
    const res = await apiClient.post('/customers', data);
    return res.data;
  },
  recordPayment: async (customerId, amount) => {
    const res = await apiClient.post(`/customers/${customerId}/payments`, { amount });
    return res.data;
  }
};
