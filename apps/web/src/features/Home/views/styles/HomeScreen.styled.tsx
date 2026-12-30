import styled from '@emotion/styled';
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
});

export const HomeTitle = styled.h1(({ theme }) => ({
  margin: 0,
  fontFamily: theme.fonts.heading,
  fontSize: 'clamp(40px, 5.4vw, 72px)',
  fontWeight: 800,
  lineHeight: 1.02,
  textWrap: 'balance',
}));

export const ProductSections = styled(Container)({
  display: 'flex',
  flexDirection: 'column',
  gap: 88,
  paddingTop: 88,
  paddingBottom: 104,
  [MOBILE]: { gap: 56, paddingTop: 56, paddingBottom: 72 },
});

export const Section = styled.section({
  display: 'flex',
  flexDirection: 'column',
  gap: 28,
  [MOBILE]: { gap: 20 },
});

export const SectionHeader = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '8px 24px',
  a: { padding: '8px 0', color: theme.colors.default.accent, fontWeight: 600, textUnderlineOffset: 4 },
}));
