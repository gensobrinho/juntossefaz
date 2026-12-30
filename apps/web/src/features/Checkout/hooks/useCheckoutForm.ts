import { useState, type ChangeEvent } from 'react';
import { maskCpf, maskPhone, maskZipCode } from '../../../shared/utils/masks';
import { EMPTY_CHECKOUT_FORM, type TCheckoutErrors, type TCheckoutForm } from '../types/TCheckoutForm';
import { validateCheckout } from '../utils/validateCheckout';

const MASKS: Partial<Record<keyof TCheckoutForm, (value: string) => string>> = {
  document: maskCpf,
  phone: maskPhone,
  zipCode: maskZipCode,
};

export function useCheckoutForm() {
  const [form, setForm] = useState<TCheckoutForm>(EMPTY_CHECKOUT_FORM);
  const [errors, setErrors] = useState<TCheckoutErrors>({});

  const setField = <TField extends keyof TCheckoutForm>(field: TField, value: TCheckoutForm[TField]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const getFieldProps = (field: Exclude<keyof TCheckoutForm, 'paymentMethod'>) => ({
    name: field,
    value: form[field],
    error: errors[field],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setField(field, MASKS[field]?.(event.target.value) ?? event.target.value),
    onBlur: () => {
      if (form[field]) {
        setErrors((current) => ({ ...current, [field]: validateCheckout(form)[field] }));
      }
    },
  });

  const validate = (): keyof TCheckoutForm | null => {
    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    const fields = Object.keys(EMPTY_CHECKOUT_FORM) as Array<keyof TCheckoutForm>;
    return fields.find((field) => nextErrors[field]) ?? null;
  };

  return { form, setField, getFieldProps, validate };
}
