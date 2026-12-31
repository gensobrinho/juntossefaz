import { QRCodeSVG } from 'qrcode.react';
import { Button, setToast, Spinner } from '@shared/components';
import TEXTS from '@shared/i18n';
import type { TPayment } from '@features/Orders/types/TOrder';
import { PageTitle } from '../../../shared/styles/layout';
import { useCountdown } from '../hooks/useCountdown';
import type { TCardOutcome } from '../utils/testCards';
import CardForm from './CardForm';
import { ConfirmHint, Countdown, PixArea, PixCode, QrFrame, StatusText, Waiting } from './styles/PaymentScreen.styled';

const { pending: texts } = TEXTS.payment;

export interface PaymentPendingProps {
  payment: TPayment;
  isConfirming: boolean;
  isDisabled: boolean;
  isCardEnabled: boolean;
  onConfirm: (action: 'confirm' | TCardOutcome) => void;
}

export default function PaymentPending({ payment, isConfirming, isDisabled, isCardEnabled, onConfirm }: PaymentPendingProps) {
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
        {isPix && <StatusText>{texts.pixDescription}</StatusText>}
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
            <Button variant="secondary" onClick={() => void handleCopy()}>{texts.copy}</Button>
          </div>
        </PixArea>
      )}

      {!isPix && isCardEnabled && (
        <CardForm isConfirming={isConfirming} isDisabled={isDisabled} onConfirm={onConfirm} />
      )}

      {isPix && (
        <div>
          <Button isLoading={isConfirming} disabled={isDisabled} onClick={() => onConfirm('confirm')}>
            {texts.confirmPix}
          </Button>
          <ConfirmHint>{texts.confirmHint}</ConfirmHint>
        </div>
      )}

      <Waiting role="status">
        <Spinner size={18} aria-hidden />
        <span>{texts.waiting}</span>
      </Waiting>
    </>
  );
}
