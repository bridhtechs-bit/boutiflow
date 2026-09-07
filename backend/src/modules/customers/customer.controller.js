import * as customerService from './customer.service.js';
import { successResponse } from '../../utils/response.js';

export const getCustomers = async (req, res, next) => {
  try {
    const customers = await customerService.getCustomers(req.shopId, req.query);
    return successResponse(res, customers, 200);
  } catch (error) { next(error); }
};

export const getCustomerById = async (req, res, next) => {
  try {
    const data = await customerService.getCustomerById(req.shopId, req.params.id);
    return successResponse(res, data, 200);
  } catch (error) { next(error); }
};

export const createCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.createCustomer(req.shopId, req.body);
    return successResponse(res, customer, 201);
  } catch (error) { next(error); }
};

export const recordPayment = async (req, res, next) => {
  try {
    const customer = await customerService.recordPayment(
      req.shopId,
      req.params.id,
      req.body.amount
    );
    return successResponse(res, customer, 200);
  } catch (error) { next(error); }
};
