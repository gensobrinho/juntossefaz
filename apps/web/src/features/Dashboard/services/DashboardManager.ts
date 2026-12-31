import type { IDashboardRepository } from '../types/IDashboardRepository';
import type { TDashboard, TDashboardPeriod } from '../types/TDashboard';

export class DashboardManager {
  constructor(private readonly repository: IDashboardRepository) {}

  getDashboard(period: TDashboardPeriod): Promise<TDashboard> {
    return this.repository.getDashboard(period);
  }
}
