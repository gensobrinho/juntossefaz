const MOCK_DELAY_MS = 350;

const wait = (ms: number) => new Promise<void>((resolve) => {
  setTimeout(resolve, ms);
});

export async function mockResponse<T>(data: T, delay = MOCK_DELAY_MS): Promise<T> {
  await wait(delay);
  return data === undefined ? data : (JSON.parse(JSON.stringify(data)) as T);
}

export class MockApiError extends Error {
  readonly response: { status: number; data: { id: string; message: string } };

  constructor(status: number, id: string, message: string) {
    super(message);
    this.name = 'MockApiError';
    this.response = { status, data: { id, message } };
  }
}

export interface MockStore<T> {
  read(): T;
  write(value: T): void;
}

export function createMockStore<T>(name: string, createSeed: () => T): MockStore<T> {
  const key = `juntossefaz:mock:${name}`;

  return {
    read() {
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          return JSON.parse(saved) as T;
        } catch {
          localStorage.removeItem(key);
        }
      }
      const seed = createSeed();
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    },
    write(value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        throw new MockApiError(413, 'storage-full', 'O navegador ficou sem espaço para os dados de teste. Use menos imagens.');
      }
    },
  };
}
