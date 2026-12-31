import { generatePath, useParams } from 'react-router-dom';
import { Badge, Button, ButtonLink, setToast, Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { PAYMENT_STATUS_TONES } from '@features/Orders/utils/orderTones';
import OrderItemsSummary from '@features/Orders/views/OrderItemsSummary';
import { DataList, Timeline } from '@features/Orders/views/styles/OrderAdmin.styled';
import { usePaymentOrder } from '@features/Payment/hooks/usePaymentOrder';
import type { TPaymentOrder } from '@features/Payment/types/IPaymentRepository';
import {
  Actions,
  OrderNumber,
  PaymentColumn,
  PaymentLayout,
  PaymentPage,
  StatusText,
} from '@features/Payment/views/styles/PaymentScreen.styled';
import { Container, MutedText, PageTitle, Panel, PanelTitle } from '../../../shared/styles/layout';
import { formatDateTime } from '../../../shared/utils/format';
import OrderSteps from './OrderSteps';

const { orderTracking: texts, adminOrders: orderTexts, payment: paymentTexts } = TEXTS;

function getDescription({ status, payment }: TPaymentOrder): string {
  if (status === 'cancelled' && payment.status !== 'pending') {
    return paymentTexts[payment.status].description;
  }
  return texts.descriptions[status];
}

function OrderContent({ order, token }: { order: TPaymentOrder; token: string }) {
  const { payment, delivery, status } = order;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast({ title: texts.linkCopied });
    } catch {
      setToast({ title: texts.linkCopyFailed });
    }
  };

  return (
    <PaymentLayout>
      <PaymentColumn>
        <OrderNumber>{paymentTexts.order(order.number)}, {formatDateTime(order.createdAt)}</OrderNumber>
        <div role="status">
          <PageTitle>{texts.titles[status]}</PageTitle>
          <StatusText>{getDescription(order)}</StatusText>
        </div>

        {status !== 'cancelled' && <OrderSteps status={status} />}

        <Actions>
          {status === 'awaiting_payment' && (
            <ButtonLink to={generatePath(RoutesEnum.PAYMENT, { token })}>{texts.pay}</ButtonLink>
          )}
          <Button variant="secondary" onClick={() => void handleCopyLink()}>{texts.copyLink}</Button>
        </Actions>
        <MutedText>{texts.linkHint}</MutedText>

        <Panel>
          <PanelTitle>{orderTexts.history}</PanelTitle>
          <Timeline>
            {[...order.history].reverse().map((event) => (
              <li key={event.id}>
                <strong>{orderTexts.status[event.status]}</strong>
                <p>{event.message}</p>
                <small>{formatDateTime(event.createdAt)}</small>
              </li>
            ))}
          </Timeline>
        </Panel>
      </PaymentColumn>

      <PaymentColumn>
        <Panel>
          <PanelTitle>{orderTexts.address}</PanelTitle>
          <DataList>
            <dt>{texts.destination}</dt>
            <dd>{delivery.district}, {delivery.city} - {delivery.state}</dd>
            {delivery.carrier && <><dt>{orderTexts.carrier}</dt><dd>{delivery.carrier}</dd></>}
            {delivery.trackingCode && <><dt>{orderTexts.trackingCode}</dt><dd>{delivery.trackingCode}</dd></>}
          </DataList>
        </Panel>

        <Panel>
          <PanelTitle>{orderTexts.payment}</PanelTitle>
          <DataList>
            <dt>{orderTexts.filterStatus}</dt>
            <dd>
              <Badge tone={PAYMENT_STATUS_TONES[payment.status]}>{orderTexts.paymentStatus[payment.status]}</Badge>
            </dd>
            <dt>{TEXTS.checkout.payment}</dt>
            <dd>{orderTexts.paymentMethod[payment.method]}</dd>
            {payment.paidAt && <><dt>{orderTexts.paidAt}</dt><dd>{formatDateTime(payment.paidAt)}</dd></>}
          </DataList>
        </Panel>

        <Panel>
          <PanelTitle>{paymentTexts.summary}</PanelTitle>
          <OrderItemsSummary
            items={order.items}
            subtotalInCents={order.subtotalInCents}
            shippingInCents={order.shippingInCents}
            totalInCents={order.totalInCents}
          />
        </Panel>
      </PaymentColumn>
    </PaymentLayout>
  );
}

export default function OrderTrackingScreen() {
  const { token = '' } = useParams<{ token: string }>();
  const { order, isLoading, isNotFound, refetch } = usePaymentOrder(token);

  const renderContent = () => {
    if (order) {
      return <OrderContent order={order} token={token} />;
    }
    if (isLoading) {
      return <Spinner centered size={28} />;
    }
    if (isNotFound) {
      return (
        <StatusMessage title={paymentTexts.notFound} description={paymentTexts.notFoundHint}>
          <ButtonLink to={RoutesEnum.PRODUCTS}>{paymentTexts.notFoundAction}</ButtonLink>
        </StatusMessage>
      );
    }
    return <StatusMessage onRetry={() => void refetch()} />;
  };

  return <Container><PaymentPage>{renderContent()}</PaymentPage></Container>;
}
