import styled from '@emotion/styled';

export const StepperRoot = styled.div(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  width: 'fit-content',
  border: `1px solid ${theme.colors.default.border}`,
  borderRadius: 8,
  backgroundColor: theme.colors.default.surface,
}));

export const StepButton = styled.button(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 44,
  height: 44,
  padding: 0,
  border: 0,
  borderRadius: 8,
  background: 'transparent',
  color: theme.colors.default.primaryText,
  cursor: 'pointer',
  '&:hover:not(:disabled)': { backgroundColor: theme.colors.default.disabledBg },
  '&:disabled': { color: theme.colors.default.grey, cursor: 'not-allowed' },
  '&:focus-visible': {
    outline: `2px solid ${theme.colors.default.focus}`,
    outlineOffset: -2,
  },
}));

export const StepValue = styled.span({
  minWidth: 28,
  textAlign: 'center',
  fontSize: 15,
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
});
