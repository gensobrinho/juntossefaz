import type { TDashboard, TDashboardPeriod } from './TDashboard';

export interface IDashboardRepository {
  getDashboard(period: TDashboardPeriod): Promise<TDashboard>;
}
