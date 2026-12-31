import TEXTS from '../i18n/index.js';
import type { EmailAdapter, EmailMessage } from './types.js';

const API_URL = 'https://api.brevo.com/v3/smtp/email';
const REQUEST_TIMEOUT_IN_MS = 10_000;
const MAX_ERROR_LENGTH = 300;

type BrevoConfig = {
  apiKey: string;
  senderEmail: string;
  senderName: string;
};

export class BrevoEmailAdapter implements EmailAdapter {
  constructor(private readonly config: BrevoConfig) {}

  async send({ to, subject, html, text }: EmailMessage): Promise<void> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'api-key': this.config.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { email: this.config.senderEmail, name: this.config.senderName },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
    });

    if (!response.ok) {
      const reason = (await response.text()).slice(0, MAX_ERROR_LENGTH);
      throw new Error(TEXTS.emails.log.rejected(response.status, reason));
    }
  }
}
