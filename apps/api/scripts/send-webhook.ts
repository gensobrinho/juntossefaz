import { createContainer } from '../src/container.js';
import type { GatewayPaymentStatus } from '../src/adapters/types.js';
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
    if (!payment?.gatewayId) {
      throw new Error(texts.paymentNotFound);
    }

    const response = await paymentAdapter.sendWebhook({
      paymentId: payment.gatewayId,
      status: status as GatewayPaymentStatus,
      amountInCents: payment.amountInCents,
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
