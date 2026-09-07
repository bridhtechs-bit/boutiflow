import { AppError } from '../errors/AppError.js';
import { ErrorCodes } from '../errors/errorCodes.js';

export const errorHandler = (err, req, res, next) => {
  let error = err;

  // Handle MongoDB Duplicate Key error (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'champ';
    const value = err.keyValue ? err.keyValue[field] : '';
    error = new AppError(
      `Cette valeur existe déjà pour le champ '${field}' (${value}).`,
      409,
      ErrorCodes.DUPLICATE_RESOURCE,
      { field, value }
    );
  }

  // Handle Mongoose CastError (e.g. invalid ObjectId)
  if (err.name === 'CastError') {
    error = new AppError(
      `Format d'identifiant invalide pour '${err.path}'.`,
      400,
      ErrorCodes.VALIDATION_ERROR,
      { path: err.path, value: err.value }
    );
  }

  // Handle Mongoose ValidationError
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
    error = new AppError(
      'Erreur de validation des données.',
      400,
      ErrorCodes.VALIDATION_ERROR,
      details
    );
  }

  // Operational error (AppError)
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {})
      }
    });
  }

  // Unhandled / unexpected internal error
  console.error('💥 Unhandled Error:', err);
  return res.status(500).json({
    success: false,
    error: {
      code: ErrorCodes.INTERNAL_ERROR,
      message: process.env.NODE_ENV === 'production' 
        ? 'Une erreur interne est survenue sur le serveur.' 
        : err.message
    }
  });
};
