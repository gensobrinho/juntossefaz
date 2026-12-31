import { Button } from '@shared/components';
import TEXTS from '@shared/i18n';
import type { TSimulatedOutcome } from '../types/IPaymentRepository';
import { SimulatorActions, SimulatorRoot } from './styles/PaymentScreen.styled';

const OUTCOMES = ['declined', 'expired'] as const satisfies TSimulatedOutcome[];

export interface PaymentSimulatorProps {
  pendingAction: string | null | undefined;
  onSelect: (outcome: TSimulatedOutcome) => void;
}

export default function PaymentSimulator({ pendingAction, onSelect }: PaymentSimulatorProps) {
  return (
    <SimulatorRoot aria-labelledby="payment-simulator">
      <h2 id="payment-simulator">{TEXTS.payment.simulator.title}</h2>
      <p>{TEXTS.payment.simulator.description}</p>
      <SimulatorActions>
        {OUTCOMES.map((outcome) => (
          <Button
            key={outcome}
            variant="secondary"
            isLoading={pendingAction === outcome}
            disabled={Boolean(pendingAction)}
            onClick={() => onSelect(outcome)}
          >
            {TEXTS.payment.simulator[outcome]}
          </Button>
        ))}
      </SimulatorActions>
    </SimulatorRoot>
  );
}
