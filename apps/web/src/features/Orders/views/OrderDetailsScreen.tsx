import { useParams } from 'react-router-dom';
import { Badge, Breadcrumb, ButtonLink, Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { AdminHeader, AdminPage, MutedText, PageTitle, Panel, PanelTitle } from '../../../shared/styles/layout';
import { formatDateTime } from '../../../shared/utils/format';
import { maskCpf, maskPhone, maskZipCode } from '../../../shared/utils/masks';
import { useOrderDetails } from '../hooks/useOrderDetails';
import type { TOrder } from '../types/TOrder';
import { ORDER_STATUS_TONES, PAYMENT_STATUS_TONES } from '../utils/orderTones';
import OrderItemsSummary from './OrderItemsSummary';
import OrderStatusPanel from './OrderStatusPanel';
import { DataList, DetailsColumn, DetailsLayout, Timeline } from './styles/OrderAdmin.styled';

const { adminOrders: texts } = TEXTS;

function OrderContent({ order }: { order: TOrder }) {
  const { customer, address, payment } = order;

  return (
    <>
      <AdminHeader>
        <div>
          <PageTitle>{texts.orderNumber(order.number)}</PageTitle>
          <MutedText>{formatDateTime(order.createdAt)}</MutedText>
        </div>
        <Badge tone={ORDER_STATUS_TONES[order.status]}>{texts.status[order.status]}</Badge>
      </AdminHeader>

      <DetailsLayout>
        <DetailsColumn>
          <Panel>
            <PanelTitle>{texts.items}</PanelTitle>
            <OrderItemsSummary
              items={order.items}
              subtotalInCents={order.subtotalInCents}
              shippingInCents={order.shippingInCents}
              totalInCents={order.totalInCents}
            />
          </Panel>

          <Panel>
            <PanelTitle>{texts.history}</PanelTitle>
            <Timeline>
              {[...order.history].reverse().map((event) => (
                <li key={event.id}>
                  <strong>{texts.status[event.status]}</strong>
                  <p>{event.message}</p>
                  <small>{texts.author[event.author]}, {formatDateTime(event.createdAt)}</small>
                </li>
              ))}
            </Timeline>
          </Panel>
        </DetailsColumn>

        <DetailsColumn>
          <OrderStatusPanel key={order.status} order={order} />

          <Panel>
            <PanelTitle>{texts.payment}</PanelTitle>
            <DataList>
              <dt>{texts.filterStatus}</dt>
              <dd>
                <Badge tone={PAYMENT_STATUS_TONES[payment.status]}>{texts.paymentStatus[payment.status]}</Badge>
              </dd>
              <dt>{TEXTS.checkout.payment}</dt>
              <dd>{texts.paymentMethod[payment.method]}</dd>
              {payment.paidAt && <><dt>{texts.paidAt}</dt><dd>{formatDateTime(payment.paidAt)}</dd></>}
              {payment.status === 'pending' && (
                <><dt>{texts.expiresAt}</dt><dd>{formatDateTime(payment.expiresAt)}</dd></>
              )}
            </DataList>
          </Panel>

          <Panel>
            <PanelTitle>{texts.customer}</PanelTitle>
            <DataList>
              <dt>{TEXTS.checkout.fields.name}</dt>
              <dd>{customer.name}</dd>
              <dt>{TEXTS.checkout.fields.email}</dt>
              <dd><a href={`mailto:${customer.email}`}>{customer.email}</a></dd>
              <dt>{TEXTS.checkout.fields.phone}</dt>
              <dd>{maskPhone(customer.phone)}</dd>
              <dt>{TEXTS.checkout.fields.document}</dt>
              <dd>{maskCpf(customer.document)}</dd>
            </DataList>
          </Panel>

          <Panel>
            <PanelTitle>{texts.address}</PanelTitle>
            <address>
              {address.street}, {address.number}{address.complement && `, ${address.complement}`}<br />
              {address.district}, {address.city} - {address.state}<br />
              {TEXTS.checkout.fields.zipCode} {maskZipCode(address.zipCode)}
            </address>
            {(order.carrier || order.trackingCode) && (
              <DataList>
                {order.carrier && <><dt>{texts.carrier}</dt><dd>{order.carrier}</dd></>}
                {order.trackingCode && <><dt>{texts.trackingCode}</dt><dd>{order.trackingCode}</dd></>}
              </DataList>
            )}
          </Panel>
        </DetailsColumn>
      </DetailsLayout>
    </>
  );
}

export default function OrderDetailsScreen() {
  const { id = '' } = useParams<{ id: string }>();
  const { order, isLoading, isNotFound, refetch } = useOrderDetails(id);

  const renderContent = () => {
    if (isLoading) {
      return <Spinner centered size={28} />;
    }
    if (order) {
      return <OrderContent order={order} />;
    }
    if (isNotFound) {
      return (
        <StatusMessage title={texts.notFound}>
          <ButtonLink variant="secondary" to={RoutesEnum.ADMIN_ORDERS}>{texts.backToList}</ButtonLink>
        </StatusMessage>
      );
    }
    return <StatusMessage onRetry={() => void refetch()} />;
  };

  return (
    <AdminPage>
      <Breadcrumb
        items={[
          { label: texts.title, to: RoutesEnum.ADMIN_ORDERS },
          { label: order ? texts.orderNumber(order.number) : texts.details },
        ]}
      />
      {renderContent()}
    </AdminPage>
  );
}
