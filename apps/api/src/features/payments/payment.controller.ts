import type { Request } from 'express';
import { HttpResponse, type ControllerResponse } from '../../utils/HttpResponse.js';
import { simulateOutcomeSchema, type PaymentOrderDto } from './payment.model.js';
import type { PaymentService } from './payment.service.js';

export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  async getPaymentOrder(req: Request): Promise<ControllerResponse<PaymentOrderDto>> {
    return HttpResponse.ok(await this.paymentService.getPaymentOrder(req.params.token as string));
  }

  async retryPayment(req: Request): Promise<ControllerResponse<PaymentOrderDto>> {
    return HttpResponse.created(await this.paymentService.retryPayment(req.params.token as string));
  }

  async cancelPayment(req: Request): Promise<ControllerResponse<PaymentOrderDto>> {
    return HttpResponse.ok(await this.paymentService.cancelPayment(req.params.token as string));
  }

  async confirmPayment(req: Request): Promise<ControllerResponse<PaymentOrderDto>> {
    return HttpResponse.ok(await this.paymentService.confirmPayment(req.params.token as string));
  }

  async receiveWebhook(req: Request): Promise<ControllerResponse> {
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    await this.paymentService.receiveWebhook(rawBody, req.headers);
    return HttpResponse.noContent();
  }

  async simulateOutcome(req: Request): Promise<ControllerResponse<PaymentOrderDto>> {
    const { outcome } = simulateOutcomeSchema.parse(req.body);
    return HttpResponse.ok(
      await this.paymentService.simulateOutcome(req.params.token as string, outcome),
    );
  }
}
