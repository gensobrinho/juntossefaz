import TEXTS from '@shared/i18n';
import type { TOrderStatus } from '@features/Orders/types/TOrder';
import { Step, Steps } from './styles/OrderTracking.styled';

const { orderTracking: texts } = TEXTS;
const STEPS = ['paid', 'preparing', 'shipped', 'completed'] as const;

export default function OrderSteps({ status }: { status: TOrderStatus }) {
  const currentIndex = STEPS.findIndex((step) => step === status);

  return (
    <Steps aria-label={texts.steps.label}>
      {STEPS.map((step, index) => (
        <Step key={step} $isDone={index <= currentIndex} aria-current={index === currentIndex ? 'step' : undefined}>
          {texts.steps[step]}
        </Step>
      ))}
    </Steps>
  );
}
