import 'dotenv/config';
import TEXTS from '../i18n/index.js';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(TEXTS.env.missing(name));
  }
  return value;
}

const port = Number(process.env.PORT) || 8000;

export const env = {
  port,
  apiUrl: (process.env.API_URL || `http://localhost:${port}`).replace(/\/+$/, ''),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
  juntoSeFaz: {
    apiUrl: (
      process.env.JUNTOSEFAZ_API_URL || 'https://www.juntosefaz.com.br/gateway/api/v1'
    ).replace(/\/+$/, ''),
    token: process.env.JUNTOSEFAZ_TOKEN?.trim() ?? '',
    webhookSecret: process.env.JUNTOSEFAZ_WEBHOOK_SECRET?.trim() ?? '',
  },
  isPaymentSimulatorEnabled:
    process.env.PAYMENT_SIMULATOR === 'true' && process.env.NODE_ENV !== 'production',
} as const;
