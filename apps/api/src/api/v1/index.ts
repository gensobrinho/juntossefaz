import { Router } from 'express';
import type { AppContainer } from '../../container.js';
import { createAuthRouter } from '../../features/auth/auth.route.js';
import { createUserRouter } from '../../features/users/user.route.js';
import { createImageRouter } from '../../features/images/image.route.js';
import { createOrderRouter } from '../../features/orders/order.route.js';
import { createProductRouter } from '../../features/products/product.route.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createDemoRouter } from '../../features/demo/demo.route.js';

export function createV1Router(container: AppContainer): Router {
  const router = Router();

  router.use('/auth', createAuthRouter(container.authController, container.jwtAdapter));
  router.use('/users', createUserRouter(container.userController, container.jwtAdapter));
  router.use('/demo', createDemoRouter(container.demoController, container.jwtAdapter));
  router.use('/products', createProductRouter(container.productController));
  router.get('/categories', asyncHandler(() => container.productController.getCategories()));
  router.get('/shipping', asyncHandler(() => container.orderController.getShipping()));
  router.use('/orders', createOrderRouter(container.orderController, container.paymentController));
  router.use('/images', createImageRouter(container.imageService));

  return router;
}
