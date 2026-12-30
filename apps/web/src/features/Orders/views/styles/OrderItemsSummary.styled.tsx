import styled from '@emotion/styled';

export const SummaryList = styled.ul({
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

export const SummaryItem = styled.li(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  color: theme.colors.default.primaryText,
  fontSize: 15,
  img: { width: 56, height: 56, flexShrink: 0, borderRadius: 8, objectFit: 'cover' },
  div: { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
  small: { color: theme.colors.default.secondaryText, fontSize: 14 },
  strong: { fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
}));

export const Totals = styled.dl(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  gap: '10px 16px',
  margin: 0,
  paddingTop: 20,
  borderTop: `1px solid ${theme.colors.default.border}`,
  color: theme.colors.default.primaryText,
  fontSize: 15,
  dd: { margin: 0, textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
  '[data-total]': { fontSize: 20, fontWeight: 700 },
}));
