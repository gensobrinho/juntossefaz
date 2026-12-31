import type { EmailAdapter } from "../../adapters/types.js";
import TEXTS from "../../i18n/index.js";
import type { OrderDetails } from "../orders/order.repository.js";
import { renderHtml, renderText } from "./notification.template.js";

const { emails: texts } = TEXTS;

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export class NotificationService {
  constructor(
    private readonly emailAdapter: EmailAdapter | null,
    private readonly webUrl: string,
  ) {}

  async sendOrderPaid(order: OrderDetails): Promise<void> {
    await this.send(order, texts.paid, [
      [texts.details.total, currencyFormatter.format(order.totalInCents / 100)],
    ]);
  }

  async sendOrderShipped(order: OrderDetails): Promise<void> {
    const details: Array<[string, string]> = [
      [texts.details.carrier, order.carrier],
      [texts.details.trackingCode, order.trackingCode],
    ];
    await this.send(
      order,
      texts.shipped,
      details.filter(([, value]) => value),
    );
  }

  private async send(
    order: OrderDetails,
    { title, description }: { title: string; description: string },
    details: Array<[string, string]>,
  ): Promise<void> {
    if (!this.emailAdapter) {
      return;
    }

    const content = {
      title,
      description,
      details: [
        [texts.details.order, `#${order.number}`] as [string, string],
        ...details,
      ],
      url: `${this.webUrl}/pedido/${order.trackingToken}`,
    };
    try {
      await this.emailAdapter.send({
        to: order.customerEmail,
        subject: texts.subject(title, order.number),
        html: renderHtml(content),
        text: renderText(content),
      });
    } catch (error) {
      console.error(
        texts.log.failed(order.number),
        error instanceof Error ? error.message : error,
      );
    }
  }
}
