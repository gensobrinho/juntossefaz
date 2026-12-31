import styled from '@emotion/styled';

export const CheckboxRoot = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 12,
  input: {
    width: 20,
    height: 20,
    margin: '2px 0 0',
    accentColor: theme.colors.default.accent,
    cursor: 'pointer',
  },
  'input:focus-visible': { outline: `2px solid ${theme.colors.default.focus}`, outlineOffset: 2 },
}));

export const CheckboxLabel = styled.label(({ theme }) => ({
  color: theme.colors.default.primaryText,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
}));

export const CheckboxHint = styled.p(({ theme }) => ({
  margin: '2px 0 0',
  color: theme.colors.default.secondaryText,
  fontSize: 13,
}));
