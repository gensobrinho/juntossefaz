import { randomUUID } from 'node:crypto';
import { env } from '../src/config/env.js';
import { createContainer } from '../src/container.js';
import { WEBHOOK_SIGNATURE_HEADER } from '../src/features/payments/payment.controller.js';
import TEXTS from '../src/i18n/index.js';

const { webhookScript: texts } = TEXTS.payments;

async function main() {
  const [orderNumber, status = 'approved'] = process.argv.slice(2);
  const { prisma, paymentAdapter } = createContainer();

  try {
    const payment = await prisma.payment.findFirst({
      where: { order: { number: Number(orderNumber) || 0 }, gatewayId: { not: null } },
      orderBy: { attempt: 'desc' },
    });
    if (!payment) {
      throw new Error(texts.paymentNotFound);
    }

    const body = JSON.stringify({
      id: `evt_${randomUUID()}`,
      data: {
        id: payment.gatewayId,
        status,
        amount: payment.amountInCents / 100,
        currency: 'BRL',
      },
    });
    const response = await fetch(`http://127.0.0.1:${env.port}/webhooks/juntosefaz`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [WEBHOOK_SIGNATURE_HEADER]: paymentAdapter.signWebhook(body),
      },
      body,
    });
    console.log(texts.result(response.status), await response.text());
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
