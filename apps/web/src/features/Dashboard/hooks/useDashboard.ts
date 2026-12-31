import { keepPreviousData, useQuery } from '@tanstack/react-query';
import dashboardManager from '../services';
import { DashboardQueryEnum } from '../types/DashboardQueryEnum';
import type { TDashboardPeriod } from '../types/TDashboard';

export function useDashboard(period: TDashboardPeriod) {
  const query = useQuery({
    queryKey: [DashboardQueryEnum.getDashboard, period],
    queryFn: () => dashboardManager.getDashboard(period),
    placeholderData: keepPreviousData,
  });

  return { dashboard: query.data ?? null, error: query.error, refetch: query.refetch };
}
