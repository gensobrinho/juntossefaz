import express, { Router } from 'express';
import type { AppContainer } from '../../container.js';
import { createAdminOrderRouter } from '../../features/orders/order.route.js';
import { createAdminProductRouter } from '../../features/products/product.route.js';
import { createAuthenticateMiddleware } from '../../middleware/authenticate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export function createAdminRouter(container: AppContainer): Router {
  const router = Router();

  router.use(createAuthenticateMiddleware(container.jwtAdapter));
  router.use(express.json({ limit: '15mb' }));
  router.get('/dashboard', asyncHandler((req) => container.dashboardController.getDashboard(req)));
  router.use('/products', createAdminProductRouter(container.productController));
  router.use('/orders', createAdminOrderRouter(container.orderController));

  return router;
}
