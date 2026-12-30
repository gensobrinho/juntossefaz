import { QRCodeSVG } from 'qrcode.react';
import { Button, setToast, Spinner } from '@shared/components';
import TEXTS from '@shared/i18n';
import type { TPayment } from '@features/Orders/types/TOrder';
import { PageTitle } from '../../../shared/styles/layout';
import { useCountdown } from '../hooks/useCountdown';
import { Countdown, PixArea, PixCode, QrFrame, StatusText, Waiting } from './styles/PaymentScreen.styled';

const { pending: texts } = TEXTS.payment;

export interface PaymentPendingProps {
  payment: TPayment;
}

export default function PaymentPending({ payment }: PaymentPendingProps) {
  const remaining = useCountdown(payment.expiresAt);
  const isPix = payment.method === 'pix';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payment.pixCode ?? '');
      setToast({ title: texts.copied });
    } catch {
      setToast({ title: texts.copyFailed });
    }
  };

  return (
    <>
      <div>
        <PageTitle>{isPix ? texts.pixTitle : texts.cardTitle}</PageTitle>
        <StatusText>{isPix ? texts.pixDescription : texts.cardDescription}</StatusText>
      </div>

      <Countdown>
        <span>{texts.expiresIn}</span>
        <strong role="timer">{remaining}</strong>
      </Countdown>

      {payment.pixCode && (
        <PixArea>
          <QrFrame>
            <QRCodeSVG value={payment.pixCode} size={184} title={texts.qrCode} />
          </QrFrame>
          <div>
            <PixCode
              readOnly
              rows={3}
              aria-label={texts.codeLabel}
              value={payment.pixCode}
              onFocus={(event) => event.target.select()}
            />
            <Button onClick={() => void handleCopy()}>{texts.copy}</Button>
          </div>
        </PixArea>
      )}

      {!isPix && (
        <div>
          <Button
            disabled={!payment.checkoutUrl}
            onClick={() => payment.checkoutUrl && window.location.assign(payment.checkoutUrl)}
          >
            {texts.openCard}
          </Button>
          {!payment.checkoutUrl && <StatusText>{texts.cardUnavailable}</StatusText>}
        </div>
      )}

      <Waiting role="status">
        <Spinner size={18} aria-hidden />
        <span>{texts.waiting}</span>
      </Waiting>
    </>
  );
}
