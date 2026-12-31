import { jest } from '@jest/globals';
import { DashboardManager } from '../services/DashboardManager';
import { mockGetDashboard } from './dashboard-responses.mock';

jest.mock('../services', () => ({
  __esModule: true,
  default: new DashboardManager({ getDashboard: mockGetDashboard }),
}));
