import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { JuntoSeFazPaymentAdapter, WEBHOOK_SIGNATURE_HEADER } from '../../../../adapters/JuntoSeFazPaymentAdapter.js';

const CONFIG = {
  apiUrl: 'https://gateway.test/v1',
  token: 'token-de-teste',
  webhookSecret: 'segredo',
  webhookUrl: 'https://loja.test/webhooks/payments',
};
const signed = (signature?: string) => ({ [WEBHOOK_SIGNATURE_HEADER.toLowerCase()]: signature });
const UNAVAILABLE = { statusCode: 502, id: 'gateway_unavailable' };
const INVALID_SIGNATURE = { statusCode: 401, id: 'invalid_signature' };

const readError = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return error;
  }
  return null;
};

describe('JuntoSeFazPaymentAdapter', () => {
  const adapter = new JuntoSeFazPaymentAdapter(CONFIG);
  let request: jest.SpiedFunction<typeof fetch>;
  let log: jest.SpiedFunction<typeof console.error>;

  beforeEach(() => {
    request = jest.spyOn(globalThis, 'fetch');
    log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should send the amount in reais with the token', async () => {
    request.mockResolvedValue(Response.json({ id: 'p1', status: 'pending', pix_code: 'PIX' }, { status: 201 }));
    await expect(
      adapter.createPayment({ reference: 'r1', amountInCents: 20980, method: 'pix' }),
    ).resolves.toEqual({ id: 'p1', status: 'pending', pixCode: 'PIX' });

    const [url, options] = request.mock.calls[0];
    expect(url).toBe('https://gateway.test/v1/payments');
    expect(options?.headers).toMatchObject({ Authorization: 'Bearer token-de-teste' });
    expect(JSON.parse(options?.body as string)).toEqual({
      amount: 209.8,
      currency: 'BRL',
      reference: 'r1',
      method: 'pix',
    });
  });

  it('should return the status of an action', async () => {
    request.mockResolvedValue(Response.json({ id: 'p1', status: 'approved' }));
    await expect(adapter.runAction('p1', 'approve')).resolves.toBe('approved');
    expect(request.mock.calls[0][0]).toBe('https://gateway.test/v1/payments/p1/approve');
  });

  it.each([
    ['refuses the token', async () => Response.json({ error: 'invalid_token' }, { status: 401 })],
    ['limits the requests', async () => new Response('limite', { status: 429 })],
    ['is offline', async () => Promise.reject(new TypeError('fetch failed'))],
    ['answers something else', async () => new Response('<html>')],
    ['answers an unknown status', async () => Response.json({ id: 'p1', status: 'captured' })],
    ['answers about another payment', async () => Response.json({ id: 'p2', status: 'approved' })],
  ])('should fail safely when the gateway %s', async (_case, answer) => {
    request.mockImplementation(answer);
    await expect(adapter.runAction('p1', 'approve')).rejects.toMatchObject(UNAVAILABLE);
    expect(JSON.stringify(log.mock.calls)).not.toContain(CONFIG.token);
  });

  it('should not call the gateway without a token', async () => {
    const withoutToken = new JuntoSeFazPaymentAdapter({ ...CONFIG, token: '' });
    await expect(withoutToken.runAction('p1', 'approve')).rejects.toMatchObject(UNAVAILABLE);
    expect(request).not.toHaveBeenCalled();
  });

  it('should confirm by sending a signed notice with the status of the gateway', async () => {
    request.mockResolvedValueOnce(Response.json({ id: 'p1', status: 'approved' }));
    request.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await adapter.requestConfirmation({ paymentId: 'p1', amountInCents: 20980 });

    const [url, options] = request.mock.calls[1];
    expect(url).toBe(CONFIG.webhookUrl);
    expect(JSON.stringify(options)).not.toContain(CONFIG.token);
    const signature = new Headers(options?.headers).get(WEBHOOK_SIGNATURE_HEADER) ?? undefined;
    expect(adapter.readWebhook(Buffer.from(options?.body as string), signed(signature))).toMatchObject({
      paymentId: 'p1',
      status: 'approved',
      amountInCents: 20980,
    });
  });

  it('should fail when the notice is refused or the gateway does not answer', async () => {
    request.mockResolvedValueOnce(Response.json({ id: 'p1', status: 'approved' }));
    request.mockResolvedValueOnce(new Response(null, { status: 401 }));
    const input = { paymentId: 'p1', amountInCents: 20980 };
    await expect(adapter.requestConfirmation(input)).rejects.toMatchObject(UNAVAILABLE);

    request.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(adapter.requestConfirmation(input)).rejects.toMatchObject(UNAVAILABLE);
    expect(request).toHaveBeenCalledTimes(3);
  });

  describe('webhook', () => {
    const body = Buffer.from(
      JSON.stringify({ id: 'evt-1', data: { id: 'p1', status: 'approved', amount: 209.8, currency: 'BRL' } }),
    );
    const now = () => Math.floor(Date.now() / 1000);

    it('should read an event with a valid signature', () => {
      expect(adapter.readWebhook(body, signed(adapter.signWebhook(body)))).toEqual({
        id: 'evt-1',
        paymentId: 'p1',
        status: 'approved',
        amountInCents: 20980,
      });
    });

    it.each([
      ['is missing', () => undefined],
      ['is malformed', () => 'abc'],
      ['is old', () => adapter.signWebhook(body, now() - 301)],
      ['is from the future', () => adapter.signWebhook(body, now() + 302)],
      ['is from another body', () => adapter.signWebhook('{}')],
      ['uses another secret', () => new JuntoSeFazPaymentAdapter({ ...CONFIG, webhookSecret: 'x' }).signWebhook(body)],
    ])('should refuse an event when the signature %s', (_case, sign) => {
      expect(readError(() => adapter.readWebhook(body, signed(sign())))).toMatchObject(INVALID_SIGNATURE);
    });

    it('should refuse every event when there is no secret', () => {
      const withoutSecret = new JuntoSeFazPaymentAdapter({ ...CONFIG, webhookSecret: '' });
      const signature = withoutSecret.signWebhook(body);
      expect(readError(() => withoutSecret.readWebhook(body, signed(signature)))).toMatchObject(INVALID_SIGNATURE);
    });
  });
});
