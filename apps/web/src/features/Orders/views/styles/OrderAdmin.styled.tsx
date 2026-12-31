import styled from '@emotion/styled';

export const OrderCell = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  whiteSpace: 'nowrap',
  fontVariantNumeric: 'tabular-nums',
  a: { padding: '6px 0', color: theme.colors.default.primaryText, fontWeight: 700, textUnderlineOffset: 3 },
  small: { color: theme.colors.default.secondaryText, fontSize: 13 },
}));

export const CustomerCell = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 120,
  overflowWrap: 'anywhere',
  small: { color: theme.colors.default.secondaryText, fontSize: 13 },
}));

export const DetailsLayout = styled.div(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)',
  alignItems: 'start',
  gap: 24,
  color: theme.colors.default.primaryText,
  address: { fontSize: 15, fontStyle: 'normal', lineHeight: 1.6 },
  '@media (max-width: 1080px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
}));

export const DetailsColumn = styled.div({ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 });

export const DataList = styled.dl(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: '10px 20px',
  margin: 0,
  fontSize: 15,
  dt: { color: theme.colors.default.secondaryText },
  dd: { margin: 0, textAlign: 'right', overflowWrap: 'anywhere' },
  a: { color: 'inherit', textUnderlineOffset: 3 },
}));

export const Timeline = styled.ol(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  li: { position: 'relative', padding: '0 0 22px 26px' },
  'li:last-of-type': { paddingBottom: 0 },
  'li::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: 6,
    width: 11,
    height: 11,
    borderRadius: '50%',
    backgroundColor: theme.colors.default.grey,
  },
  'li:first-of-type::before': { backgroundColor: theme.colors.default.accent },
  'li:not(:last-of-type)::after': {
    content: '""',
    position: 'absolute',
    left: 5,
    top: 20,
    bottom: -4,
    width: 1,
    backgroundColor: theme.colors.default.border,
  },
  p: { margin: '2px 0', fontSize: 15, overflowWrap: 'anywhere' },
  small: { color: theme.colors.default.secondaryText, fontSize: 13 },
}));
