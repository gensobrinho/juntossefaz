import { FiBarChart2, FiBox, FiShoppingBag } from 'react-icons/fi';
import type { SidebarNavItem } from '@shared/components/Sidebar/Sidebar';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '../types/RoutesEnum';

export const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { to: RoutesEnum.ADMIN, label: TEXTS.admin.nav.dashboard, icon: FiBarChart2, end: true },
  { to: RoutesEnum.ADMIN_PRODUCTS, label: TEXTS.admin.nav.products, icon: FiBox },
  { to: RoutesEnum.ADMIN_ORDERS, label: TEXTS.admin.nav.orders, icon: FiShoppingBag },
];
