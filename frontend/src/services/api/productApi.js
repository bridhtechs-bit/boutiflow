import { apiClient } from './apiClient.js';

export const productApi = {
  getProducts: async (params = {}) => {
    const res = await apiClient.get('/products', { params });
    return res.data;
  },
  getLowStockProducts: async () => {
    const res = await apiClient.get('/products/low-stock');
    return res.data;
  },
  getProductById: async (id) => {
    const res = await apiClient.get(`/products/${id}`);
    return res.data;
  },
  createProduct: async (data) => {
    const res = await apiClient.post('/products', data);
    return res.data;
  },
  updateProduct: async (id, data) => {
    const res = await apiClient.patch(`/products/${id}`, data);
    return res.data;
  },
  deleteProduct: async (id) => {
    const res = await apiClient.delete(`/products/${id}`);
    return res.data;
  }
};
