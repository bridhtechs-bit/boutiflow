import * as authService from './auth.service.js';
import { successResponse } from '../../utils/response.js';

export const register = async (req, res, next) => {
  try {
    const data = await authService.registerMerchant(req.body);
    return successResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const data = await authService.loginMerchant(req.body);
    return successResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const data = await authService.getCurrentUser(req.user._id);
    return successResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
