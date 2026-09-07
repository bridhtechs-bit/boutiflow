import * as shopService from './shop.service.js';
import { successResponse } from '../../utils/response.js';

export const createShop = async (req, res, next) => {
  try {
    const shop = await shopService.createShop(req.user._id, req.body);
    return successResponse(res, shop, 201);
  } catch (error) {
    next(error);
  }
};

export const getMyShop = async (req, res, next) => {
  try {
    const shop = await shopService.getMyShop(req.user._id);
    return successResponse(res, shop, 200);
  } catch (error) {
    next(error);
  }
};

export const updateMyShop = async (req, res, next) => {
  try {
    const shop = await shopService.updateMyShop(req.user._id, req.body);
    return successResponse(res, shop, 200);
  } catch (error) {
    next(error);
  }
};

export const getPublicShop = async (req, res, next) => {
  try {
    const shop = await shopService.getPublicShopBySlug(req.params.slug);
    return successResponse(res, shop, 200);
  } catch (error) {
    next(error);
  }
};
