import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { AppError } from './errors/AppError.js';
import authRoutes from './modules/auth/auth.routes.js';
import shopRoutes from './modules/shops/shop.routes.js';
import categoryRoutes from './modules/categories/category.routes.js';
import productRoutes from './modules/products/product.routes.js';
import inventoryRoutes from './modules/inventory/inventory.routes.js';
import orderRoutes from './modules/orders/order.routes.js';
import customerRoutes from './modules/customers/customer.routes.js';
import supplierRoutes from './modules/suppliers/supplier.routes.js';
import catalogRoutes from './modules/catalog/catalog.routes.js';
import { authenticate } from './middlewares/authenticate.js';
import { requireShop } from './middlewares/requireShop.js';
import { getDashboardSummary } from './modules/orders/order.controller.js';

import { apiLimiter } from './middlewares/rateLimiter.js';

export const createApp = () => {
  const app = express();

  // Security & standard middlewares
  app.use(helmet());
  app.use(
    cors({
      origin: [env.CORS_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true
    })
  );
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(morgan((tokens, req, res) => JSON.stringify({
      timestamp: new Date().toISOString(),
      severity: Number(tokens.status(req, res)) >= 500 ? 'error' : 'info',
      action: 'http.request',
      method: req.method,
      path: req.originalUrl?.split('?')[0],
      statusCode: Number(tokens.status(req, res)),
      responseTimeMs: Number(tokens['response-time'](req, res)),
      userId: req.user?._id?.toString(),
      shopId: req.shopId?.toString()
    }))));
  }

  // Global API rate limiting
  app.use('/api', apiLimiter);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'boutiflow-api',
      timestamp: new Date().toISOString()
    });
  });

  // Business Modules API
  app.use('/api/auth', authRoutes);
  app.use('/api/shops', shopRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/suppliers', supplierRoutes);

  // Dashboard summary (auth + shop required)
  app.get('/api/dashboard/summary', authenticate, requireShop, getDashboardSummary);

  // Public Catalog Routes
  app.use('/api/public/shops', catalogRoutes);

  // 404 Not Found Catch-all
  app.all('*', (req, res, next) => {
    next(AppError.notFound(`Route introuvable : ${req.method} ${req.originalUrl}`));
  });

  // Global Error Handler
  app.use(errorHandler);

  return app;
};
