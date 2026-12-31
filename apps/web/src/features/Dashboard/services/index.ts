import { DashboardManager } from './DashboardManager';
import { DashboardRepository } from './DashboardRepository';

export default new DashboardManager(new DashboardRepository());
