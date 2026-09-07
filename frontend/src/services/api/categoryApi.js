import { apiClient } from './apiClient.js';

export const categoryApi = {
  getCategories: async () => {
    const res = await apiClient.get('/categories');
    return res.data;
  },
  createCategory: async (data) => {
    const res = await apiClient.post('/categories', data);
    return res.data;
  },
  updateCategory: async (id, data) => {
    const res = await apiClient.patch(`/categories/${id}`, data);
    return res.data;
  },
  deleteCategory: async (id) => {
    const res = await apiClient.delete(`/categories/${id}`);
    return res.data;
  }
};
