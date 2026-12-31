import type { ImageService } from '../images/image.service.js';
import type { OrderDto } from './order.model.js';
import type { OrderDetails } from './order.repository.js';
import { getCurrentPayment } from './order.rules.js';

export function toOrderDto(order: OrderDetails, imageService: ImageService): OrderDto {
  const payment = getCurrentPayment(order);
  return {
    id: order.id,
    number: order.number,
    trackingToken: order.trackingToken,
    customer: {
      name: order.customerName,
      email: order.customerEmail,
      phone: order.customerPhone,
      document: order.customerDocument,
    },
    address: order.address as OrderDto['address'],
    items: order.items.map(({ productId, name, imageUrl, unitPriceInCents, quantity }) => ({
      productId,
      name,
      imageUrl: imageService.toPublicUrl(imageUrl),
      unitPriceInCents,
      quantity,
    })),
    subtotalInCents: order.subtotalInCents,
    shippingInCents: order.shippingInCents,
    totalInCents: order.totalInCents,
    status: order.status,
    payment: {
      id: payment.id,
      method: payment.method,
      status: payment.status,
      amountInCents: payment.amountInCents,
      pixCode: payment.pixCode,
      isReady: payment.gatewayId !== null,
      expiresAt: order.expiresAt.toISOString(),
      paidAt: payment.paidAt?.toISOString() ?? null,
    },
    carrier: order.carrier,
    trackingCode: order.trackingCode,
    history: order.events.map(({ id, status, message, author, createdAt }) => ({
      id,
      status,
      message,
      author,
      createdAt: createdAt.toISOString(),
    })),
    createdAt: order.createdAt.toISOString(),
  };
}
