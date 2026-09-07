import * as inventoryService from './inventory.service.js';
import { successResponse } from '../../utils/response.js';

export const adjustStock = async (req, res, next) => {
  try {
    const product = await inventoryService.adjustStock(req.shopId, req.body);
    return successResponse(res, product, 200);
  } catch (error) {
    next(error);
  }
};
