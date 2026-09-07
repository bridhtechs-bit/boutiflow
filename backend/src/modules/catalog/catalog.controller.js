import * as catalogService from './catalog.service.js';
import { successResponse } from '../../utils/response.js';

export const getPublicCatalog = async (req, res, next) => {
  try {
    const data = await catalogService.getPublicShopCatalog(req.params.slug, req.query);
    return successResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getPublicProduct = async (req, res, next) => {
  try {
    const data = await catalogService.getPublicProduct(req.params.slug, req.params.productSlug);
    return successResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
