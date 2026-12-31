import 'dotenv/config';
import { env } from './src/config/env.js';
import TEXTS from './src/i18n/index.js';
import { createApp } from './src/index.js';

const EXPIRATION_INTERVAL_IN_MS = 30_000;

const { app, container } = createApp();

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`API running at http://localhost:${env.port}`);
  if (!container.isEmailEnabled) {
    console.log(TEXTS.emails.log.disabled);
  }
});

const expirationTimer = setInterval(async () => {
  try {
    const count = await container.paymentService.expireOverdueOrders();
    if (count > 0) {
      console.log(TEXTS.orders.log.expired(count));
    }
  } catch (error) {
    console.error(TEXTS.orders.log.expirationFailed, error);
  }
}, EXPIRATION_INTERVAL_IN_MS);

async function shutdown() {
  clearInterval(expirationTimer);
  server.close();
  await container.prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
