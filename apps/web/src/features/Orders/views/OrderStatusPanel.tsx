import { useState } from 'react';
import { Button, Dialog, Input } from '@shared/components';
import TEXTS from '@shared/i18n';
import { MutedText, Panel, PanelTitle } from '../../../shared/styles/layout';
import { useUpdateOrderStatus } from '../hooks/useUpdateOrderStatus';
import type { TOrder, TOrderStatus } from '../types/TOrder';
import { canCancelOrder, getNextStatus } from '../utils/orderTransitions';

const { adminOrders: texts } = TEXTS;

const getActionLabel = (status: TOrderStatus) =>
  texts.actions[status as keyof typeof texts.actions];

export default function OrderStatusPanel({ order }: { order: TOrder }) {
  const [message, setMessage] = useState('');
  const [carrier, setCarrier] = useState(order.carrier);
  const [trackingCode, setTrackingCode] = useState(order.trackingCode);
  const [isCancelOpen, setCancelOpen] = useState(false);
  const { updateStatus, isUpdating } = useUpdateOrderStatus(order);

  const nextStatus = getNextStatus(order);
  const canCancel = canCancelOrder(order);

  const cancelOrder = () => updateStatus(
    { status: 'cancelled', message: '', carrier: '', trackingCode: '' },
    { onSettled: () => setCancelOpen(false) },
  );

  return (
    <Panel>
      <PanelTitle>{texts.nextStep}</PanelTitle>

      {nextStatus ? (
        <>
          {nextStatus === 'shipped' && (
            <>
              <Input label={texts.carrier} value={carrier} onChange={(event) => setCarrier(event.target.value)} />
              <Input
                label={texts.trackingCode}
                value={trackingCode}
                onChange={(event) => setTrackingCode(event.target.value)}
              />
            </>
          )}
          <Input
            label={texts.message}
            helperText={texts.messageHint}
            maxLength={240}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <Button
            isLoading={isUpdating && !isCancelOpen}
            onClick={() => updateStatus({ status: nextStatus, message, carrier, trackingCode })}
          >
            {getActionLabel(nextStatus)}
          </Button>
        </>
      ) : (
        <MutedText>{order.status === 'awaiting_payment' ? texts.waitingPayment : texts.finished}</MutedText>
      )}

      {canCancel && (
        <Button variant="danger" disabled={isUpdating} onClick={() => setCancelOpen(true)}>{texts.cancel}</Button>
      )}

      <Dialog
        open={isCancelOpen}
        onClose={() => setCancelOpen(false)}
        title={texts.cancelDialog.title}
        description={order.payment.status === 'approved' ? texts.cancelDialog.paid : texts.cancelDialog.unpaid}
        primaryButtonLabel={texts.cancel}
        primaryButtonVariant="danger"
        primaryButtonAction={cancelOrder}
        isPrimaryLoading={isUpdating}
        secondaryButtonLabel={texts.cancelDialog.keep}
      />
    </Panel>
  );
}
