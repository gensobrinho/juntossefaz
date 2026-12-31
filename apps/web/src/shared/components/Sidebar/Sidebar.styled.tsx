import styled from '@emotion/styled';
import { Link, NavLink } from 'react-router-dom';
import { MOBILE } from '../../styles/layout';

export const SidebarRoot = styled.aside(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  width: 240,
  minWidth: 240,
  height: '100%',
  padding: '32px 20px',
  backgroundColor: theme.colors.default.surface,
  borderRight: `1px solid ${theme.colors.default.border}`,
  color: theme.colors.default.primaryText,
  [MOBILE]: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px 12px',
    width: '100%',
    height: 'auto',
    padding: '12px 16px',
    borderRight: 0,
    borderBottom: `1px solid ${theme.colors.default.border}`,
  },
}));

export const SidebarFooter = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  marginTop: 'auto',
  [MOBILE]: { flexDirection: 'row', order: 2, marginTop: 0 },
});

export const BrandLink = styled(Link)(({ theme }) => ({
  margin: 0,
  marginBottom: 40,
  padding: '0 12px',
  fontSize: 22,
  fontWeight: 700,
  lineHeight: 1.2,
  fontFamily: theme.fonts.heading,
  color: theme.colors.default.primaryText,
  textDecoration: 'none',
  display: 'inline-block',
  cursor: 'pointer',
  [MOBILE]: { marginBottom: 0, padding: 0 },
}));

export const NavList = styled.nav({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  [MOBILE]: { flexDirection: 'row', gap: 4, order: 3, width: '100%' },
});

export const NavItem = styled(NavLink)(({ theme }) => {
  const colors = theme.colors.default;

  return {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    boxSizing: 'border-box',
    minHeight: 44,
    padding: '10px 12px',
    borderRadius: 10,
    color: colors.primaryText,
    fontSize: 15,
    fontWeight: 500,
    lineHeight: 1.2,
    textDecoration: 'none',
    transition: 'background-color 150ms ease',
    '&:hover': {
      backgroundColor: colors.disabledBg,
    },
    '&.active': {
      backgroundColor: colors.accentSurface,
      color: colors.accentHover,
      fontWeight: 600,
    },
    '&:focus': { outline: 'none' },
    '&:focus-visible': {
      outline: `2px solid ${colors.focus}`,
      outlineOffset: 2,
    },
    svg: {
      flexShrink: 0,
      width: 20,
      height: 20,
    },
    [MOBILE]: { flex: 1, justifyContent: 'center', gap: 6, padding: '10px 6px', fontSize: 14, svg: { width: 16, height: 16 } },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  };
});
