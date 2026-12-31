import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { ProductController } from './product.controller.js';

export function createProductRouter(controller: ProductController): Router {
  const router = Router();

  router.get('/', asyncHandler((req) => controller.getCatalog(req)));
  router.get('/:slug', asyncHandler((req) => controller.getProductBySlug(req)));

  return router;
}

export function createAdminProductRouter(controller: ProductController): Router {
  const router = Router();

  router.get('/', asyncHandler((req) => controller.getAdminProducts(req)));
  router.get('/:id', asyncHandler((req) => controller.getProductById(req)));
  router.post('/', asyncHandler((req) => controller.createProduct(req)));
  router.put('/:id', asyncHandler((req) => controller.updateProduct(req)));
  router.delete('/:id', asyncHandler((req) => controller.deleteProduct(req)));

  return router;
}
