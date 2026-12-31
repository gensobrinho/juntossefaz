import { FiBarChart2 } from 'react-icons/fi';
import type { SidebarNavItem } from '@shared/components/Sidebar/Sidebar';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '../types/RoutesEnum';

export const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { to: RoutesEnum.ADMIN, label: TEXTS.admin.nav.dashboard, icon: FiBarChart2, end: true },
];
