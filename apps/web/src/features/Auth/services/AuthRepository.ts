import { mockAuthenticate, mockGetUserInfo } from '../mocks/auth-responses.mock';
import type { IAuthRepository, LoginCredentials } from '../types/IAuthRepository';

export class AuthRepository implements IAuthRepository {
  authenticate(credentials: LoginCredentials) {
    return mockAuthenticate(credentials);
  }

  getUserInfo(token: string) {
    return mockGetUserInfo(token);
  }
}
