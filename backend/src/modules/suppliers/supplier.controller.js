import * as supplierService from './supplier.service.js';
import { successResponse } from '../../utils/response.js';

export const getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await supplierService.getSuppliers(req.shopId);
    return successResponse(res, suppliers, 200);
  } catch (error) { next(error); }
};

export const getSupplierById = async (req, res, next) => {
  try {
    const supplier = await supplierService.getSupplierById(req.shopId, req.params.id);
    return successResponse(res, supplier, 200);
  } catch (error) { next(error); }
};

export const createSupplier = async (req, res, next) => {
  try {
    const supplier = await supplierService.createSupplier(req.shopId, req.body);
    return successResponse(res, supplier, 201);
  } catch (error) { next(error); }
};

export const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await supplierService.updateSupplier(req.shopId, req.params.id, req.body);
    return successResponse(res, supplier, 200);
  } catch (error) { next(error); }
};

export const deleteSupplier = async (req, res, next) => {
  try {
    const result = await supplierService.deleteSupplier(req.shopId, req.params.id);
    return successResponse(res, result, 200);
  } catch (error) { next(error); }
};

export const restockProduct = async (req, res, next) => {
  try {
    const result = await supplierService.restockProduct(
      req.shopId,
      req.params.id,
      req.body,
      req.user._id
    );
    return successResponse(res, result, 200);
  } catch (error) { next(error); }
};
