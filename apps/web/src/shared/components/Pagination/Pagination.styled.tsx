import styled from '@emotion/styled';

export const PaginationRoot = styled.nav({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 16,
});

export const PageStatus = styled.span(({ theme }) => ({
  color: theme.colors.default.secondaryText,
  fontSize: 14,
  fontVariantNumeric: 'tabular-nums',
}));
