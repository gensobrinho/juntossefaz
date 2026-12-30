import styled from '@emotion/styled';
import { MOBILE } from '../../../../shared/styles/layout';

export const ProductPage = styled.div({
  padding: '32px 0 96px',
  [MOBILE]: { padding: '20px 0 64px' },
});

export const ProductLayout = styled.div({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)',
  alignItems: 'start',
  gap: 64,
  marginTop: 24,
  '@media (max-width: 1040px)': { gap: 36 },
  [MOBILE]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 },
});

export const Details = styled.div({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 16,
  minWidth: 0,
});

export const ProductName = styled.h1(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.primaryText,
  fontFamily: theme.fonts.heading,
  fontSize: 'clamp(32px, 4vw, 48px)',
  lineHeight: 1.08,
  overflowWrap: 'anywhere',
}));

export const Summary = styled.p(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.secondaryText,
  fontSize: 18,
}));

export const Price = styled.p(({ theme }) => ({
  margin: '8px 0 0',
  color: theme.colors.default.primaryText,
  fontSize: 30,
  fontWeight: 700,
  fontVariantNumeric: 'tabular-nums',
}));

export const BuyRow = styled.div({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
  width: '100%',
  marginTop: 8,
  '& > button': { flex: '1 1 200px', maxWidth: 320, minHeight: 48, fontSize: 16 },
  [MOBILE]: { '& > button': { maxWidth: 'none' } },
});

export const Description = styled.section(({ theme }) => ({
  marginTop: 24,
  color: theme.colors.default.primaryText,
  h2: { margin: '0 0 8px', fontFamily: theme.fonts.heading, fontSize: 20 },
  p: { margin: 0, maxWidth: '62ch', fontSize: 16, lineHeight: 1.65, whiteSpace: 'pre-line' },
}));

export const Related = styled.section({
  display: 'flex',
  flexDirection: 'column',
  gap: 28,
  marginTop: 96,
  [MOBILE]: { marginTop: 64 },
});
