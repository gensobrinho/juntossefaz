import express, { Router } from 'express';
import type { AppContainer } from '../../container.js';
import { createAdminProductRouter } from '../../features/products/product.route.js';
import { createAuthenticateMiddleware } from '../../middleware/authenticate.js';

export function createAdminRouter(container: AppContainer): Router {
  const router = Router();

  router.use(createAuthenticateMiddleware(container.jwtAdapter));
  router.use(express.json({ limit: '15mb' }));
  router.use('/products', createAdminProductRouter(container.productController));

  return router;
}
