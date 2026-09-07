import * as categoryService from './category.service.js';
import { successResponse } from '../../utils/response.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getCategories(req.shopId);
    return successResponse(res, categories, 200);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.shopId, req.body);
    return successResponse(res, category, 201);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(req.shopId, req.params.id, req.body);
    return successResponse(res, category, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const result = await categoryService.deleteCategory(req.shopId, req.params.id);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};
