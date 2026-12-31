import { jest } from '@jest/globals';
import { Storage } from '../../../shared/utils/storage';
import { AuthManager } from '../services/AuthManager';
import { mockAuthenticate, mockGetUserInfo } from './auth-responses.mock';

jest.mock('../services', () => ({
  __esModule: true,
  default: new AuthManager({ authenticate: mockAuthenticate, getUserInfo: mockGetUserInfo }, Storage),
}));
