import { mockResponse } from '../../../shared/mocks/mockApi';
import { AuthError } from '../types/AuthError';
import type { LoginCredentials } from '../types/IAuthRepository';
import { MOCK_ACCOUNTS } from './auth-credentials.mock';

export async function mockAuthenticate({ username, password }: LoginCredentials) {
  const account = MOCK_ACCOUNTS.find((item) => item.username === username && item.password === password);
  if (!account) {
    throw new AuthError('invalidCredentials');
  }
  return mockResponse({ accessToken: account.token });
}

export async function mockGetUserInfo(token: string) {
  const account = MOCK_ACCOUNTS.find((item) => item.token === token);
  if (!account) {
    throw new AuthError('invalidSession');
  }
  return mockResponse(account.user, 0);
}
