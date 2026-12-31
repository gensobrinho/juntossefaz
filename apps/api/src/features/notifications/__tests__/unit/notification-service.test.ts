import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { BrevoEmailAdapter } from '../../../../adapters/BrevoEmailAdapter.js';
import type { EmailAdapter } from '../../../../adapters/types.js';
import { createOrderEntity } from '../../../orders/__tests__/mocks/order-test-data.mock.js';
import { NotificationService } from '../../notification.service.js';

const WEB_URL = 'https://loja.exemplo.com';
const MESSAGE = { to: 'ana@exemplo.com', subject: 'Assunto', html: '<p>Oi</p>', text: 'Oi' };

function createService() {
  const send = jest.fn<EmailAdapter['send']>(async () => undefined);
  return { send, service: new NotificationService({ send }, WEB_URL) };
}

describe('NotificationService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should send the link of the order page when the order is paid', async () => {
    const { service, send } = createService();
    await service.sendOrderPaid(createOrderEntity('paid', 'approved'));

    const [email] = send.mock.calls[0];
    expect(email).toMatchObject({
      to: 'ana@exemplo.com',
      subject: 'Pedido #1001: Pagamento aprovado',
    });
    expect(email.html).toContain(`href="${WEB_URL}/pedido/token-1"`);
    expect(email.text).toContain(`${WEB_URL}/pedido/token-1`);
    expect(email.text).toMatch(/R\$\s39,90/);
  });

  it('should escape the tracking data and hide what is empty', async () => {
    const { service, send } = createService();
    await service.sendOrderShipped({ ...createOrderEntity('shipped'), carrier: '<b>X</b>' });

    const [{ html }] = send.mock.calls[0];
    expect(html).toContain('&lt;b&gt;X&lt;/b&gt;');
    expect(html).not.toContain('Código de rastreio');
  });

  it('should not break the order when the e-mail fails', async () => {
    const { service, send } = createService();
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    send.mockRejectedValue(new Error('HTTP 500'));

    await expect(service.sendOrderPaid(createOrderEntity('paid'))).resolves.toBeUndefined();
    expect(JSON.stringify(log.mock.calls)).not.toContain('ana@exemplo.com');
  });

  it('should do nothing when e-mails are off', async () => {
    const service = new NotificationService(null, WEB_URL);
    await expect(service.sendOrderPaid(createOrderEntity('paid'))).resolves.toBeUndefined();
  });
});

describe('BrevoEmailAdapter', () => {
  const adapter = new BrevoEmailAdapter({
    apiKey: 'chave',
    senderEmail: 'loja@exemplo.com',
    senderName: 'Loja',
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should send the message in the format of the Brevo API', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('{}', { status: 201 }));
    await adapter.send(MESSAGE);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(init?.headers).toMatchObject({ 'api-key': 'chave' });
    expect(JSON.parse(init?.body as string)).toEqual({
      sender: { email: 'loja@exemplo.com', name: 'Loja' },
      to: [{ email: 'ana@exemplo.com' }],
      subject: 'Assunto',
      htmlContent: '<p>Oi</p>',
      textContent: 'Oi',
    });
  });

  it('should fail with the reason given by Brevo, without the key', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('{"code":"unauthorized"}', { status: 401 }));

    const error = await adapter.send(MESSAGE).catch((reason: Error) => reason);
    expect(String(error)).toContain('401');
    expect(String(error)).toContain('unauthorized');
    expect(String(error)).not.toContain('chave');
  });
});
