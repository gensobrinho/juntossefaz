import TEXTS from '@shared/i18n';
import { formatCurrency } from '../../../shared/utils/format';
import type { TOrderItem } from '../types/TOrder';
import { SummaryItem, SummaryList, Totals } from './styles/OrderItemsSummary.styled';

export interface OrderItemsSummaryProps {
  items: TOrderItem[];
  subtotalInCents: number;
  shippingInCents: number | null;
  totalInCents: number;
}

export default function OrderItemsSummary({
  items, subtotalInCents, shippingInCents, totalInCents,
}: OrderItemsSummaryProps) {
  return (
    <>
      <SummaryList>
        {items.map((item) => (
          <SummaryItem key={item.productId}>
            {item.imageUrl && <img src={item.imageUrl} alt="" width={56} height={56} />}
            <div>
              <span>{item.name}</span>
              <small>{item.quantity} × {formatCurrency(item.unitPriceInCents)}</small>
            </div>
            <strong>{formatCurrency(item.unitPriceInCents * item.quantity)}</strong>
          </SummaryItem>
        ))}
      </SummaryList>
      <Totals>
        <dt>{TEXTS.checkout.subtotal}</dt>
        <dd>{formatCurrency(subtotalInCents)}</dd>
        <dt>{TEXTS.checkout.shipping}</dt>
        <dd>{shippingInCents === null ? '...' : formatCurrency(shippingInCents)}</dd>
        <dt data-total>{TEXTS.checkout.total}</dt>
        <dd data-total>{formatCurrency(totalInCents)}</dd>
      </Totals>
    </>
  );
}
