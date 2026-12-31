import { DemoApi } from '@shared/api';
import { DashboardManager } from './DashboardManager';
import { DashboardRepository } from './DashboardRepository';

export default new DashboardManager(new DashboardRepository(new DemoApi()));
