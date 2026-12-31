import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import TEXTS from '@shared/i18n';
import { BrandLink, NavItem, NavList, SidebarFooter, SidebarRoot } from './Sidebar.styled';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: IconType;
  end?: boolean;
}

export interface SidebarProps {
  items: SidebarNavItem[];
  brandTo: string;
  footer?: ReactNode;
}

export default function Sidebar({ items, brandTo, footer }: SidebarProps) {
  return (
    <SidebarRoot>
      <BrandLink to={brandTo}>{TEXTS.sidebar.brand}</BrandLink>
      <NavList aria-label={TEXTS.sidebar.navigation}>
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavItem key={to} to={to} end={end}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </NavItem>
        ))}
      </NavList>
      {footer && <SidebarFooter>{footer}</SidebarFooter>}
    </SidebarRoot>
  );
}
