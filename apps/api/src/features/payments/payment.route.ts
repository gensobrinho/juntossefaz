import express, { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { PaymentController } from './payment.controller.js';

export function createWebhookRouter(controller: PaymentController): Router {
  const router = Router();

  router.use(express.raw({ type: 'application/json', limit: '32kb' }));
  router.post('/juntosefaz', asyncHandler((req) => controller.receiveWebhook(req)));

  return router;
}
