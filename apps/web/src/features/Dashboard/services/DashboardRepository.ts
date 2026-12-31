import { DASHBOARD_API, type DemoApi } from '@shared/api';
import type { IDashboardRepository } from '../types/IDashboardRepository';
import type { TDashboard, TDashboardPeriod } from '../types/TDashboard';

export class DashboardRepository implements IDashboardRepository {
  constructor(private readonly api: DemoApi) {}

  async getDashboard(period: TDashboardPeriod) {
    const response = await this.api.get<TDashboard>(DASHBOARD_API.ENTRY_POINTS.ADMIN_DASHBOARD, {
      params: { period },
    });
    return response.data;
  }
}
