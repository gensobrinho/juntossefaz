import TEXTS from '@shared/i18n';
import { isValidCpf } from '../../../shared/utils/isValidCpf';
import { onlyDigits } from '../../../shared/utils/masks';
import type { TCheckoutErrors, TCheckoutForm } from '../types/TCheckoutForm';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REQUIRED_FIELDS = ['street', 'number', 'district', 'city', 'state'] as const;

export function validateCheckout(form: TCheckoutForm): TCheckoutErrors {
  const { errors: messages } = TEXTS.checkout;
  const errors: TCheckoutErrors = {};

  if (form.name.trim().split(/\s+/).length < 2) {
    errors.name = messages.name;
  }
  if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = messages.email;
  }
  if (onlyDigits(form.phone).length < 10) {
    errors.phone = messages.phone;
  }
  if (!isValidCpf(form.document)) {
    errors.document = messages.document;
  }
  if (onlyDigits(form.zipCode).length !== 8) {
    errors.zipCode = messages.zipCode;
  }
  REQUIRED_FIELDS.forEach((field) => {
    if (!form[field].trim()) {
      errors[field] = messages.required;
    }
  });

  return errors;
}
