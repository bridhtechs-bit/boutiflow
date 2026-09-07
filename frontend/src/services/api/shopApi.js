import { apiClient } from './apiClient.js';

export const shopApi = {
  createShop: async (data) => {
    const res = await apiClient.post('/shops', data);
    return res.data;
  },
  getMyShop: async () => {
    const res = await apiClient.get('/shops/me');
    return res.data;
  },
  updateMyShop: async (data) => {
    const res = await apiClient.patch('/shops/me', data);
    return res.data;
  },
  getPublicShop: async (slug) => {
    const res = await apiClient.get(`/public/shops/${slug}`);
    return res.data;
  }
};
