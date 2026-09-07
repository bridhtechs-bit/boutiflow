import { ErrorCodes } from './errorCodes.js';

export class AppError extends Error {
  constructor(message, statusCode = 400, code = ErrorCodes.INTERNAL_ERROR, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, code = ErrorCodes.VALIDATION_ERROR, details = null) {
    return new AppError(message, 400, code, details);
  }

  static unauthorized(message = 'Accès non autorisé', code = ErrorCodes.UNAUTHORIZED) {
    return new AppError(message, 401, code);
  }

  static forbidden(message = 'Action interdite', code = ErrorCodes.FORBIDDEN) {
    return new AppError(message, 403, code);
  }

  static notFound(message = 'Ressource introuvable', code = ErrorCodes.NOT_FOUND) {
    return new AppError(message, 404, code);
  }

  static conflict(message, code = ErrorCodes.CONFLICT, details = null) {
    return new AppError(message, 409, code, details);
  }
}
