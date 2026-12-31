import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button, Input } from '@shared/components';
import TEXTS from '@shared/i18n';
import { FieldGrid } from '@features/Checkout/views/styles/CheckoutScreen.styled';
import { Panel } from '../../../shared/styles/layout';
import { maskCardNumber, maskExpiry, onlyDigits } from '../../../shared/utils/masks';
import { findTestCard, TEST_CARDS, type TCardOutcome } from '../utils/testCards';
import { validateCard, type TCardErrors, type TCardForm } from '../utils/validateCard';
import { ConfirmHint, TestCards } from './styles/PaymentScreen.styled';

const { card: texts } = TEXTS.payment;

const EMPTY_FORM: TCardForm = { cardNumber: '', cardHolder: '', cardExpiry: '', cardCode: '' };

const MASKS: Partial<Record<keyof TCardForm, (value: string) => string>> = {
  cardNumber: maskCardNumber,
  cardExpiry: maskExpiry,
  cardCode: (value) => onlyDigits(value).slice(0, 3),
};

const getExampleExpiry = () => `12/${String(new Date().getFullYear() + 3).slice(-2)}`;

export interface CardFormProps {
  isConfirming: boolean;
  isDisabled: boolean;
  onConfirm: (outcome: TCardOutcome) => void;
}

export default function CardForm({ isConfirming, isDisabled, onConfirm }: CardFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<TCardErrors>({});

  const getFieldProps = (name: keyof TCardForm) => ({
    name,
    value: form[name],
    error: errors[name],
    autoComplete: 'off',
    required: true,
    onChange: ({ target }: ChangeEvent<HTMLInputElement>) => {
      const value = MASKS[name]?.(target.value) ?? target.value;
      setForm((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
  });

  const fillWith = (cardNumber: string) => {
    setForm({ cardNumber, cardHolder: texts.exampleHolder, cardExpiry: getExampleExpiry(), cardCode: '123' });
    setErrors({});
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isDisabled) {
      return;
    }
    const nextErrors = validateCard(form);
    setErrors(nextErrors);

    const [invalidField] = Object.keys(nextErrors);
    if (invalidField) {
      formRef.current?.querySelector<HTMLElement>(`[name="${invalidField}"]`)?.focus();
      return;
    }
    const card = findTestCard(form.cardNumber);
    if (card) {
      onConfirm(card.outcome);
    }
  };

  return (
    <Panel>
      <TestCards>
        <p>{texts.testCards}</p>
        {TEST_CARDS.map(({ number, outcome }) => (
          <Button key={number} type="button" variant="secondary" disabled={isDisabled} onClick={() => fillWith(number)}>
            {texts.useCard[outcome]} {number}
          </Button>
        ))}
      </TestCards>
      <form ref={formRef} onSubmit={handleSubmit} noValidate autoComplete="off" aria-label={texts.title}>
        <FieldGrid>
          <div data-span="6"><Input {...getFieldProps('cardNumber')} label={texts.number} inputMode="numeric" /></div>
          <div data-span="6"><Input {...getFieldProps('cardHolder')} label={texts.holder} maxLength={60} /></div>
          <div data-span="3">
            <Input {...getFieldProps('cardExpiry')} label={texts.expiry} placeholder={texts.expiryPlaceholder} inputMode="numeric" />
          </div>
          <div data-span="3"><Input {...getFieldProps('cardCode')} label={texts.code} inputMode="numeric" /></div>
          <div data-span="6">
            <Button type="submit" isLoading={isConfirming} disabled={isDisabled}>{texts.submit}</Button>
            <ConfirmHint>{texts.hint}</ConfirmHint>
          </div>
        </FieldGrid>
      </form>
    </Panel>
  );
}
