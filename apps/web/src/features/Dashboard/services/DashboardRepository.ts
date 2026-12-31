import { mockGetDashboard } from '../mocks/dashboard-responses.mock';
import type { IDashboardRepository } from '../types/IDashboardRepository';
import type { TDashboardPeriod } from '../types/TDashboard';

export class DashboardRepository implements IDashboardRepository {
  getDashboard(period: TDashboardPeriod) {
    return mockGetDashboard(period);
  }
}
