const MOCK_DELAY_MS = 350;

const wait = (ms: number) => new Promise<void>((resolve) => {
  setTimeout(resolve, ms);
});

export async function mockResponse<T>(data: T, delay = MOCK_DELAY_MS): Promise<T> {
  await wait(delay);
  return data;
}

export class MockApiError extends Error {
  readonly response: { status: number; data: { id: string; message: string } };

  constructor(status: number, id: string, message: string) {
    super(message);
    this.name = 'MockApiError';
    this.response = { status, data: { id, message } };
  }
}
