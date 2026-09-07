import { apiClient } from './apiClient.js';

export const supplierApi = {
  getSuppliers: async () => {
    const res = await apiClient.get('/suppliers');
    return res.data;
  },
  getSupplierById: async (id) => {
    const res = await apiClient.get(`/suppliers/${id}`);
    return res.data;
  },
  createSupplier: async (data) => {
    const res = await apiClient.post('/suppliers', data);
    return res.data;
  },
  updateSupplier: async (id, data) => {
    const res = await apiClient.put(`/suppliers/${id}`, data);
    return res.data;
  },
  deleteSupplier: async (id) => {
    const res = await apiClient.delete(`/suppliers/${id}`);
    return res.data;
  },
  restock: async (supplierId, data) => {
    const res = await apiClient.post(`/suppliers/${supplierId}/restock`, data);
    return res.data;
  }
};
