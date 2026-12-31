import cors from 'cors';
import express from 'express';
import { createContainer } from './container.js';
import { createAdminRouter } from './api/v1/admin.js';
import { createV1Router } from './api/v1/index.js';
import { createDocsRouter } from './features/docs/docs.route.js';
import { createWebhookRouter } from './features/payments/payment.route.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  const container = createContainer();

  app.use(cors());
  app.use(createDocsRouter());
  app.use('/admin', createAdminRouter(container));
  app.use('/webhooks', createWebhookRouter(container.paymentController));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(createV1Router(container));

  app.use(errorHandler);

  return { app, container };
}
