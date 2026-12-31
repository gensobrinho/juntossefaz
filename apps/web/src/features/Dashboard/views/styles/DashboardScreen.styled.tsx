import styled from '@emotion/styled';
import { MOBILE } from '../../../../shared/styles/layout';

export const PeriodField = styled.div({ width: 200 });

export const Metrics = styled.dl(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  gap: '20px 56px',
  margin: '0 0 12px',
  dt: { color: theme.colors.default.secondaryText, fontSize: 15 },
  dd: {
    margin: '4px 0 0',
    color: theme.colors.default.primaryText,
    fontSize: 26,
    fontWeight: 600,
    lineHeight: 1.15,
  },
  '[data-main] dd': { fontFamily: theme.fonts.heading, fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 700 },
  [MOBILE]: { gap: '16px 32px', '[data-main]': { width: '100%' } },
}));

export const PanelGrid = styled.div(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
  alignItems: 'start',
  gap: 24,
  '& > section:first-of-type': { gridRow: 'span 2' },
  a: { width: 'fit-content', padding: '6px 0', color: theme.colors.default.primaryText, fontWeight: 600, textUnderlineOffset: 3 },
  '@media (max-width: 1080px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
}));

export const Rows = styled.ul(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  color: theme.colors.default.primaryText,
  fontSize: 15,
  li: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    padding: '10px 0',
  },
  'li + li': { borderTop: `1px solid ${theme.colors.default.border}` },
  div: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  small: { color: theme.colors.default.secondaryText, fontSize: 14 },
  strong: { fontWeight: 600, whiteSpace: 'nowrap' },
}));
