const MOCK_DELAY_MS = 350;

const wait = (ms: number) => new Promise<void>((resolve) => {
  setTimeout(resolve, ms);
});

export async function mockResponse<T>(data: T, delay = MOCK_DELAY_MS): Promise<T> {
  await wait(delay);
  return data;
}
