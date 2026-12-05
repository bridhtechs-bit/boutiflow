import * as orderService from './order.service.js';
import { successResponse } from '../../utils/response.js';

export const createOrder = async (req, res, next) => {
  try {
    const order = await orderService.createOrder(req.shopId, req.body, req.user._id);
    return successResponse(res, order, 201);
  } catch (error) {
    next(error);
  }
};

export const prepareOrder = async (req, res, next) => {
  try {
    const order = await orderService.prepareOrder(req.shopId, req.params.id, req.body.items);
    return successResponse(res, order, 200);
  } catch (error) {
    next(error);
  }
};

export const confirmOrderExit = async (req, res, next) => {
  try {
    const order = await orderService.confirmOrderExit(req.shopId, req.params.id, req.user._id);
    return successResponse(res, order, 200);
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const result = await orderService.getOrders(req.shopId, req.query);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.shopId, req.params.id);
    return successResponse(res, order, 200);
  } catch (error) {
    next(error);
  }
};

export const getDashboardSummary = async (req, res, next) => {
  try {
    const summary = await orderService.getDashboardSummary(req.shopId);
    return successResponse(res, summary, 200);
  } catch (error) {
    next(error);
  }
};
