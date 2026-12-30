import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { Container, MOBILE } from '../../shared/styles/layout';

export const LayoutRoot = styled.div({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
});

export const SkipLink = styled.a(({ theme }) => ({
  position: 'absolute',
  left: 16,
  top: -60,
  zIndex: 100,
  padding: '10px 16px',
  borderRadius: 8,
  backgroundColor: theme.colors.default.primary,
  color: theme.colors.default.onAccent,
  '&:focus': { top: 12 },
}));

export const Header = styled.header(({ theme }) => ({
  position: 'sticky',
  top: 0,
  zIndex: 30,
  borderBottom: `1px solid ${theme.colors.default.border}`,
  backgroundColor: theme.colors.default.surface,
}));

export const HeaderContent = styled(Container)({
  display: 'flex',
  alignItems: 'center',
  gap: 32,
  minHeight: 72,
  [MOBILE]: { gap: 12, minHeight: 64 },
});

export const Brand = styled(Link)(({ theme }) => ({
  color: theme.colors.default.accent,
  fontFamily: theme.fonts.heading,
  fontSize: 26,
  fontWeight: 800,
  textDecoration: 'none',
  '&:focus-visible': { outline: `2px solid ${theme.colors.default.focus}`, outlineOffset: 4 },
  [MOBILE]: { fontSize: 21 },
}));

export const Main = styled.main({ flex: 1, '&:focus': { outline: 'none' } });

export const Footer = styled.footer(({ theme }) => ({
  padding: '40px 0',
  backgroundColor: theme.colors.default.primary,
  color: theme.colors.default.onAccent,
  fontSize: 15,
}));

export const FooterContent = styled(Container)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '16px 32px',
  p: { margin: 0 },
  a: { color: 'inherit', padding: '10px 0', textUnderlineOffset: 4 },
});
