import { FiMinus, FiPlus } from 'react-icons/fi';
import TEXTS from '@shared/i18n';
import { StepButton, StepperRoot, StepValue } from './QuantityStepper.styled';

export interface QuantityStepperProps {
  value: number;
  max: number;
  min?: number;
  itemName: string;
  onChange: (value: number) => void;
}

export default function QuantityStepper({ value, max, min = 1, itemName, onChange }: QuantityStepperProps) {
  return (
    <StepperRoot role="group" aria-label={TEXTS.quantity.label(itemName)}>
      <StepButton
        type="button"
        aria-label={TEXTS.quantity.decrease(itemName)}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <FiMinus aria-hidden="true" />
      </StepButton>
      <StepValue aria-live="polite">{value}</StepValue>
      <StepButton
        type="button"
        aria-label={TEXTS.quantity.increase(itemName)}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <FiPlus aria-hidden="true" />
      </StepButton>
    </StepperRoot>
  );
}
