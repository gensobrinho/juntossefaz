import { useRef, useState, type FormEvent } from 'react';
import { Button, ButtonLink, Input, Select, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { useCart } from '@features/Cart/hooks/useCart';
import type { TPaymentMethod } from '@features/Orders/types/TOrder';
import OrderItemsSummary from '@features/Orders/views/OrderItemsSummary';
import { Container, PageTitle, Panel, PanelTitle } from '../../../shared/styles/layout';
import { getErrorMessage } from '../../../shared/utils/getErrorMessage';
import { useCheckoutForm } from '../hooks/useCheckoutForm';
import { usePlaceOrder } from '../hooks/usePlaceOrder';
import { useShipping } from '../hooks/useShipping';
import { BRAZILIAN_STATES } from '../utils/brazilianStates';
import {
  CheckoutColumn,
  CheckoutLayout,
  CheckoutPage,
  FieldGrid,
  FormAlert,
  MethodOption,
  Methods,
  SummaryColumn,
} from './styles/CheckoutScreen.styled';

const { fields, methods } = TEXTS.checkout;
const PAYMENT_METHODS = Object.entries(methods) as Array<[TPaymentMethod, readonly [string, string]]>;

export default function CheckoutScreen() {
  const formRef = useRef<HTMLFormElement>(null);
  const { items, subtotalInCents, clearCart } = useCart();
  const { shippingInCents, error: shippingError, refetch: refetchShipping } = useShipping();
  const { form, setField, getFieldProps, validate } = useCheckoutForm();
  const { placeOrder, isPlacing } = usePlaceOrder();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdNumber, setCreatedNumber] = useState<number | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isPlacing) {
      return;
    }

    const invalidField = validate();
    if (invalidField) {
      setSubmitError(TEXTS.checkout.errors.invalid);
      formRef.current?.querySelector<HTMLElement>(`[name="${invalidField}"]`)?.focus();
      return;
    }

    setSubmitError(null);
    try {
      const { number } = await placeOrder({ form, items });
      setCreatedNumber(number);
      clearCart();
    } catch (error) {
      setSubmitError(getErrorMessage(error, TEXTS.checkout.errors.submit));
    }
  };

  if (createdNumber !== null) {
    return (
      <Container>
        <StatusMessage
          title={TEXTS.checkout.created.title(createdNumber)}
          description={TEXTS.checkout.created.description}
        >
          <ButtonLink to={RoutesEnum.PRODUCTS}>{TEXTS.checkout.created.action}</ButtonLink>
        </StatusMessage>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container>
        <StatusMessage title={TEXTS.cart.empty}>
          <ButtonLink to={RoutesEnum.PRODUCTS}>{TEXTS.cart.emptyAction}</ButtonLink>
        </StatusMessage>
      </Container>
    );
  }

  return (
    <Container>
      <CheckoutPage>
        <PageTitle>{TEXTS.checkout.title}</PageTitle>
        <CheckoutLayout ref={formRef} onSubmit={handleSubmit} noValidate aria-busy={isPlacing}>
          <CheckoutColumn>
            <Panel>
              <PanelTitle>{TEXTS.checkout.customer}</PanelTitle>
              <FieldGrid>
                <div data-span="6"><Input {...getFieldProps('name')} label={fields.name} autoComplete="name" required /></div>
                <div data-span="6">
                  <Input
                    {...getFieldProps('email')}
                    label={fields.email}
                    helperText={fields.emailHint}
                    type="email"
                    autoComplete="email"
                    required
                  />
                </div>
                <div data-span="3"><Input {...getFieldProps('document')} label={fields.document} inputMode="numeric" required /></div>
                <div data-span="3"><Input {...getFieldProps('phone')} label={fields.phone} type="tel" autoComplete="tel-national" required /></div>
              </FieldGrid>
            </Panel>

            <Panel>
              <PanelTitle>{TEXTS.checkout.address}</PanelTitle>
              <FieldGrid>
                <div data-span="2"><Input {...getFieldProps('zipCode')} label={fields.zipCode} inputMode="numeric" autoComplete="postal-code" required /></div>
                <div data-span="4"><Input {...getFieldProps('street')} label={fields.street} autoComplete="address-line1" required /></div>
                <div data-span="2"><Input {...getFieldProps('number')} label={fields.number} required /></div>
                <div data-span="4"><Input {...getFieldProps('complement')} label={fields.complement} autoComplete="address-line2" /></div>
                <div data-span="6"><Input {...getFieldProps('district')} label={fields.district} autoComplete="address-level3" required /></div>
                <div data-span="4"><Input {...getFieldProps('city')} label={fields.city} autoComplete="address-level2" required /></div>
                <div data-span="2">
                  <Select
                    {...getFieldProps('state')}
                    label={fields.state}
                    placeholder={fields.statePlaceholder}
                    options={BRAZILIAN_STATES}
                    autoComplete="address-level1"
                    required
                  />
                </div>
              </FieldGrid>
            </Panel>

            <Panel>
              <Methods>
                <legend>{TEXTS.checkout.payment}</legend>
                {PAYMENT_METHODS.map(([method, [title, description]]) => (
                  <MethodOption key={method}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={form.paymentMethod === method}
                      onChange={() => setField('paymentMethod', method)}
                    />
                    <span>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                  </MethodOption>
                ))}
              </Methods>
            </Panel>
          </CheckoutColumn>

          <SummaryColumn>
            <Panel>
              <PanelTitle>{TEXTS.checkout.summary}</PanelTitle>
              <OrderItemsSummary
                items={items}
                subtotalInCents={subtotalInCents}
                shippingInCents={shippingInCents}
                totalInCents={subtotalInCents + (shippingInCents ?? 0)}
              />
              {shippingError && (
                <StatusMessage title={TEXTS.checkout.errors.shipping} onRetry={() => void refetchShipping()} />
              )}
              {submitError && <FormAlert role="alert">{submitError}</FormAlert>}
              <Button type="submit" fullWidth isLoading={isPlacing} disabled={shippingInCents === null}>
                {isPlacing ? TEXTS.checkout.submitting : TEXTS.checkout.submit}
              </Button>
            </Panel>
          </SummaryColumn>
        </CheckoutLayout>
      </CheckoutPage>
    </Container>
  );
}
