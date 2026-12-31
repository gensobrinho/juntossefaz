import styled from '@emotion/styled';

export const CartList = styled.ul({
  display: 'flex',
  flexDirection: 'column',
  gap: 24,
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

export const CartItem = styled.li({
  display: 'flex',
  gap: 16,
  img: { width: 88, height: 88, flexShrink: 0, borderRadius: 10, objectFit: 'cover' },
});

export const ItemInfo = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  flex: 1,
  minWidth: 0,
  color: theme.colors.default.primaryText,
  fontSize: 15,
  strong: { fontVariantNumeric: 'tabular-nums' },
}));

export const ItemControls = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  marginTop: 6,
});

export const RemoveButton = styled.button(({ theme }) => ({
  minHeight: 44,
  padding: '0 8px',
  border: 0,
  borderRadius: 8,
  background: 'none',
  color: theme.colors.default.secondaryText,
  fontSize: 14,
  textDecoration: 'underline',
  textUnderlineOffset: 3,
  cursor: 'pointer',
  '&:hover': { color: theme.colors.default.danger },
  '&:focus-visible': { outline: `2px solid ${theme.colors.default.focus}` },
}));

export const EmptyCart = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 16,
  color: theme.colors.default.primaryText,
  p: { margin: 0, fontSize: 16 },
}));

export const CartFooter = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  width: '100%',
  p: { margin: 0, color: theme.colors.default.secondaryText, fontSize: 14 },
}));

export const SubtotalRow = styled.div(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  color: theme.colors.default.primaryText,
  fontSize: 18,
  strong: { fontVariantNumeric: 'tabular-nums' },
}));
