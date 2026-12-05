import * as inventoryService from './inventory.service.js';
import { INVENTORY_MOVEMENT_SOURCES } from './inventory.model.js';
import { successResponse } from '../../utils/response.js';

export const adjustStock = async (req, res, next) => {
  try {
    const { productId, adjustment, reason } = req.body;
    const movement = await inventoryService.adjustStock(
      req.shopId,
      productId,
      adjustment,
      INVENTORY_MOVEMENT_SOURCES.MANUAL_ADJUSTMENT,
      reason,
      req.user._id
    );
    return successResponse(res, movement, 200);
  } catch (error) {
    next(error);
  }
};
