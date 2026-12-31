import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import type { TPaymentStatus } from '@features/Orders/types/TOrder';
import OrderItemsSummary from '@features/Orders/views/OrderItemsSummary';
import { Button, ButtonLink, Dialog, Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { useState } from 'react';
import { generatePath, useParams } from 'react-router-dom';
import { Container, PageTitle, Panel, PanelTitle } from '../../../shared/styles/layout';
import { usePaymentActions } from '../hooks/usePaymentActions';
import { usePaymentOrder } from '../hooks/usePaymentOrder';
import PaymentPending from './PaymentPending';
import PaymentSimulator from './PaymentSimulator';
import StatusIllustration from './StatusIllustration';
import {
  Actions,
  OrderNumber,
  PaymentColumn,
  PaymentLayout,
  PaymentPage,
  StatusText,
} from './styles/PaymentScreen.styled';

const { payment: texts } = TEXTS;

export default function PaymentScreen() {
  const { token = '' } = useParams<{ token: string }>();
  const { order, isLoading, isNotFound, refetch } = usePaymentOrder(token);
  const { runAction, pendingAction } = usePaymentActions(token);
  const [isCancelOpen, setCancelOpen] = useState(false);

  if (isLoading) {
    return (
      <PaymentPage>
        <Spinner centered size={28} />
      </PaymentPage>
    );
  }

  if (!order && !isNotFound) {
    return (
      <Container>
        <StatusMessage onRetry={() => void refetch()} />
      </Container>
    );
  }

  if (!order) {
    return (
      <Container>
        <StatusMessage title={texts.notFound} description={texts.notFoundHint}>
          <ButtonLink to={RoutesEnum.PRODUCTS}>{texts.notFoundAction}</ButtonLink>
        </StatusMessage>
      </Container>
    );
  }

  const { payment } = order;
  const confirmActions = payment.method === 'pix' ? ['confirm'] : ['approved', 'declined'];
  const isPending = payment.status === 'pending';
  const isDeclined = payment.status === 'declined';
  const isOpen = isPending || isDeclined;

  const renderResult = (status: Exclude<TPaymentStatus, 'pending'>) => (
    <>
      <StatusIllustration status={status} />
      <div role="status">
        <PageTitle>{texts[status].title}</PageTitle>
        <StatusText>{texts[status].description}</StatusText>
      </div>
      <Actions>
        {isDeclined ? (
          <Button
            isLoading={pendingAction === 'retry'}
            disabled={Boolean(pendingAction)}
            onClick={() => runAction('retry')}
          >
            {texts.declined.action}
          </Button>
        ) : (
          <>
            <ButtonLink to={generatePath(RoutesEnum.ORDER, { token })}>{texts.trackOrder}</ButtonLink>
            <ButtonLink variant="secondary" to={RoutesEnum.PRODUCTS}>
              {texts[status].action}
            </ButtonLink>
          </>
        )}
      </Actions>
    </>
  );

  const renderPayment = () => {
    if (payment.status !== 'pending') {
      return renderResult(payment.status);
    }
    if (payment.isReady) {
      return (
        <PaymentPending
          payment={payment}
          isConfirming={confirmActions.includes(pendingAction ?? '')}
          isDisabled={Boolean(pendingAction)}
          isCardEnabled={order.isSimulated}
          onConfirm={runAction}
        />
      );
    }
    return (
      <>
        <div role="status">
          <PageTitle>{texts.unavailable.title}</PageTitle>
          <StatusText>{texts.unavailable.description}</StatusText>
        </div>
        <Actions>
          <Button
            isLoading={pendingAction === 'retry'}
            disabled={Boolean(pendingAction)}
            onClick={() => runAction('retry')}
          >
            {texts.unavailable.action}
          </Button>
        </Actions>
      </>
    );
  };

  return (
    <Container>
      <PaymentPage>
        <PaymentLayout>
          <PaymentColumn>
            <OrderNumber>{texts.order(order.number)}</OrderNumber>
            {renderPayment()}
            {isOpen && (
              <Actions>
                <Button
                  variant="secondary"
                  isLoading={pendingAction === 'cancel'}
                  disabled={Boolean(pendingAction)}
                  onClick={() => setCancelOpen(true)}
                >
                  {texts.pending.cancel}
                </Button>
              </Actions>
            )}
            {isPending && payment.isReady && order.isSimulated && (
              <PaymentSimulator method={payment.method} pendingAction={pendingAction} onSelect={runAction} />
            )}
          </PaymentColumn>

          <Panel>
            <PanelTitle>{texts.summary}</PanelTitle>
            <OrderItemsSummary
              items={order.items}
              subtotalInCents={order.subtotalInCents}
              shippingInCents={order.shippingInCents}
              totalInCents={order.totalInCents}
            />
          </Panel>
        </PaymentLayout>
      </PaymentPage>

      <Dialog
        open={isCancelOpen && isOpen}
        onClose={() => setCancelOpen(false)}
        title={texts.cancelDialog.title}
        description={texts.cancelDialog.description}
        primaryButtonLabel={texts.cancelDialog.confirm}
        primaryButtonVariant="danger"
        primaryButtonAction={() => {
          setCancelOpen(false);
          runAction('cancel');
        }}
        secondaryButtonLabel={texts.cancelDialog.keep}
      />
    </Container>
  );
}
