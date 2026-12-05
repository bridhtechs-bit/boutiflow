import * as receiptService from './receipt.service.js';
import { successResponse } from '../../utils/response.js';

export const createReceipt = async (req, res, next) => {
  try {
    const receipt = await receiptService.createReceipt(req.shopId, req.user._id, req.body);
    return successResponse(res, receipt, 201);
  } catch (error) {
    next(error);
  }
};

export const getReceipts = async (req, res, next) => {
  try {
    const result = await receiptService.getReceipts(req.shopId, req.query);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

export const getReceiptById = async (req, res, next) => {
  try {
    const receipt = await receiptService.getReceiptById(req.shopId, req.params.id);
    return successResponse(res, receipt, 200);
  } catch (error) {
    next(error);
  }
};
