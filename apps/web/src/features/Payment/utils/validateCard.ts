import TEXTS from '@shared/i18n';
import { onlyDigits } from '../../../shared/utils/masks';
import { findTestCard } from './testCards';

const { errors: messages } = TEXTS.payment.card;

export type TCardForm = {
  cardNumber: string;
  cardHolder: string;
  cardExpiry: string;
  cardCode: string;
};

export type TCardErrors = Partial<Record<keyof TCardForm, string>>;

function isExpiryValid(value: string, now: Date): boolean {
  const [month, year] = value.split('/').map(Number);
  if (!/^\d{2}\/\d{2}$/.test(value) || month < 1 || month > 12) {
    return false;
  }
  return new Date(2000 + year, month) > now;
}

export function validateCard(form: TCardForm, now = new Date()): TCardErrors {
  const errors: TCardErrors = {};

  if (!findTestCard(form.cardNumber)) {
    errors.cardNumber = messages.number;
  }
  if (!form.cardHolder.trim()) {
    errors.cardHolder = messages.holder;
  }
  if (!isExpiryValid(form.cardExpiry, now)) {
    errors.cardExpiry = messages.expiry;
  }
  if (onlyDigits(form.cardCode).length !== 3) {
    errors.cardCode = messages.code;
  }
  return errors;
}
