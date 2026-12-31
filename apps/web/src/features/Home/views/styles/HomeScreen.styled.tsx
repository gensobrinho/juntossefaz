import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { Container, MOBILE } from '../../../../shared/styles/layout';

export const Home = styled.section(({ theme }) => ({
  overflow: 'hidden',
  backgroundColor: theme.colors.default.accent,
  color: theme.colors.default.onAccent,
}));

export const HomeContent = styled(Container)({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.15fr)',
  alignItems: 'center',
  gap: 48,
  minHeight: 'min(640px, calc(100vh - 72px))',
  paddingTop: 40,
  paddingBottom: 40,
  img: { width: 'calc(100% + max(32px, (100vw - 1240px) / 2 + 32px))', maxWidth: 'none', height: 'auto' },
  '@media (min-width: 1700px)': { img: { width: '118%' } },
  [MOBILE]: {
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: 28,
    minHeight: 0,
    paddingTop: 36,
    paddingBottom: 28,
    img: { width: '100%' },
  },
});

export const HomeText = styled.div({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 20,
  p: { margin: 0, maxWidth: '34ch', fontSize: 19, lineHeight: 1.5 },
  a: { minHeight: 50, padding: '12px 24px', fontSize: 16 },
  'a:focus-visible': { outlineColor: '#FFFFFF' },
});

export const HomeTitle = styled.h1(({ theme }) => ({
  margin: 0,
  fontFamily: theme.fonts.heading,
  fontSize: 'clamp(40px, 5.4vw, 72px)',
  fontWeight: 800,
  lineHeight: 1.02,
  textWrap: 'balance',
}));

export const Section = styled(Container.withComponent('section'))({
  display: 'flex',
  flexDirection: 'column',
  gap: 28,
  paddingTop: 88,
  [MOBILE]: { gap: 20, paddingTop: 56 },
});

export const SectionHeader = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '8px 24px',
  a: { padding: '8px 0', color: theme.colors.default.accent, fontWeight: 600, textUnderlineOffset: 4 },
}));

export const CategoryList = styled.ul({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: 16,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  [MOBILE]: {
    display: 'flex',
    overflowX: 'auto',
    margin: '0 -20px',
    padding: '4px 20px',
    li: { flex: '0 0 132px' },
  },
});

export const CategoryLink = styled(Link)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
  color: theme.colors.default.primaryText,
  fontSize: 17,
  fontWeight: 600,
  textAlign: 'center',
  textDecoration: 'none',
  img: { width: '100%', aspectRatio: '1', borderRadius: '50%', objectFit: 'cover' },
  '&:hover span': { textDecoration: 'underline', textUnderlineOffset: 4 },
  '&:focus-visible': { outline: `2px solid ${theme.colors.default.focus}`, outlineOffset: 4, borderRadius: 12 },
}));

export const Spotlight = styled.section(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)',
  alignItems: 'center',
  marginTop: 96,
  backgroundColor: theme.colors.default.bg,
  img: { width: '100%', height: 'min(620px, 48vw)', objectFit: 'cover' },
  [MOBILE]: {
    gridTemplateColumns: 'minmax(0, 1fr)',
    marginTop: 64,
    img: { height: 'auto', aspectRatio: '1' },
  },
}));

export const SpotlightText = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 16,
  padding: 'clamp(28px, 6vw, 88px)',
  h2: { fontSize: 'clamp(32px, 4.4vw, 56px)', lineHeight: 1.05, textWrap: 'balance' },
  p: { margin: 0, maxWidth: '40ch', color: theme.colors.default.secondaryText, fontSize: 18 },
  strong: { fontSize: 24, fontVariantNumeric: 'tabular-nums' },
  [MOBILE]: { padding: '28px 20px 40px' },
}));

export const Steps = styled.ol(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  li: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.6fr)',
    gap: '4px 32px',
    padding: '22px 0',
    borderTop: `1px solid ${theme.colors.default.border}`,
  },
  h3: { margin: 0, fontFamily: theme.fonts.heading, fontSize: 22, lineHeight: 1.25 },
  p: { margin: 0, color: theme.colors.default.secondaryText, fontSize: 17 },
  [MOBILE]: { li: { gridTemplateColumns: 'minmax(0, 1fr)', padding: '18px 0' } },
}));

export const Delivery = styled.section({
  marginTop: 88,
  padding: '72px 0',
  backgroundColor: '#F2B33D',
  h2: { maxWidth: '18ch', fontSize: 'clamp(34px, 5vw, 60px)', lineHeight: 1.04 },
  p: { margin: '20px 0 0', maxWidth: '52ch', fontSize: 18 },
  [MOBILE]: { marginTop: 56, padding: '48px 0' },
});

export const Faq = styled.div(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.6fr)',
  gap: 32,
  details: { borderBottom: `1px solid ${theme.colors.default.border}` },
  summary: { padding: '18px 0', fontSize: 18, fontWeight: 600, cursor: 'pointer' },
  'summary:focus-visible': { outline: `2px solid ${theme.colors.default.focus}`, outlineOffset: 2 },
  p: { margin: '0 0 20px', maxWidth: '58ch', color: theme.colors.default.secondaryText, fontSize: 16 },
  [MOBILE]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 },
}));

export const Closing = styled(Section)({
  alignItems: 'center',
  paddingBottom: 104,
  textAlign: 'center',
  h2: { fontSize: 'clamp(34px, 5vw, 60px)' },
  a: { minHeight: 50, padding: '12px 24px', fontSize: 16 },
  [MOBILE]: { paddingBottom: 72 },
});
