import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { PaymentController } from '../payments/payment.controller.js';
import type { OrderController } from './order.controller.js';

export function createOrderRouter(
  orderController: OrderController,
  paymentController: PaymentController,
): Router {
  const router = Router();

  router.post('/', asyncHandler((req) => orderController.createOrder(req)));
  router.get('/:token', asyncHandler((req) => paymentController.getPaymentOrder(req)));
  router.post('/:token/payments', asyncHandler((req) => paymentController.retryPayment(req)));
  router.post('/:token/cancel', asyncHandler((req) => paymentController.cancelPayment(req)));
  router.post('/:token/confirm', asyncHandler((req) => paymentController.confirmPayment(req)));
  router.post('/:token/simulate', asyncHandler((req) => paymentController.simulateOutcome(req)));

  return router;
}

export function createAdminOrderRouter(controller: OrderController): Router {
  const router = Router();

  router.get('/', asyncHandler((req) => controller.getOrders(req)));
  router.get('/:id', asyncHandler((req) => controller.getOrderById(req)));
  router.patch('/:id/status', asyncHandler((req) => controller.updateStatus(req)));

  return router;
}
