import * as productService from './product.service.js';
import { successResponse } from '../../utils/response.js';

export const getProducts = async (req, res, next) => {
  try {
    const products = await productService.getProducts(req.shopId, req.query);
    return successResponse(res, products, 200);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.shopId, req.params.id);
    return successResponse(res, product, 200);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.shopId, req.body);
    return successResponse(res, product, 201);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(req.shopId, req.params.id, req.body);
    return successResponse(res, product, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const result = await productService.deleteProduct(req.shopId, req.params.id);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

export const getLowStock = async (req, res, next) => {
  try {
    const products = await productService.getLowStockProducts(req.shopId);
    return successResponse(res, products, 200);
  } catch (error) {
    next(error);
  }
};
