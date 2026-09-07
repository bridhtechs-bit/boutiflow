import { apiClient } from './apiClient.js';

export const inventoryApi = {
  adjustStock: async ({ productId, adjustment, reason }) => {
    const res = await apiClient.post('/inventory/adjust', {
      productId,
      adjustment,
      reason
    });
    return res.data;
  }
};
