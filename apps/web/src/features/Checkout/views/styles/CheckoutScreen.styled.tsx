import styled from '@emotion/styled';
import { MOBILE } from '../../../../shared/styles/layout';

export const CheckoutPage = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: 32,
  padding: '48px 0 96px',
  [MOBILE]: { gap: 20, padding: '28px 0 64px' },
});

export const CheckoutLayout = styled.form({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)',
  alignItems: 'start',
  gap: 24,
  '@media (max-width: 960px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
});

export const CheckoutColumn = styled.div({ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 });

export const SummaryColumn = styled.aside({
  position: 'sticky',
  top: 96,
  minWidth: 0,
  '@media (max-width: 960px)': { position: 'static' },
});

export const FieldGrid = styled.div({
  display: 'grid',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  gap: 18,
  '[data-span="2"]': { gridColumn: 'span 2' },
  '[data-span="3"]': { gridColumn: 'span 3' },
  '[data-span="4"]': { gridColumn: 'span 4' },
  '[data-span="6"]': { gridColumn: 'span 6' },
  input: { fontSize: 16 },
  select: { fontSize: 16 },
  '@media (max-width: 480px)': {
    '[data-span="3"]': { gridColumn: 'span 6' },
    '[data-span="2"]': { gridColumn: 'span 3' },
    '[data-span="2"] + [data-span="4"]': { gridColumn: 'span 6' },
  },
});

export const Methods = styled.fieldset(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  margin: 0,
  padding: 0,
  border: 0,
  legend: {
    marginBottom: 20,
    padding: 0,
    color: theme.colors.default.primaryText,
    fontFamily: theme.fonts.heading,
    fontSize: 20,
    fontWeight: 700,
  },
}));

export const MethodOption = styled.label(({ theme }) => {
  const colors = theme.colors.default;

  return {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 14,
    padding: 16,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    color: colors.primaryText,
    cursor: 'pointer',
    '&:has(input:checked)': { borderColor: colors.accent, backgroundColor: colors.accentSurface },
    '&:has(input:focus-visible)': { outline: `2px solid ${colors.focus}`, outlineOffset: 2 },
    input: { width: 20, height: 20, margin: '2px 0 0', accentColor: colors.accent },
    span: { display: 'flex', flexDirection: 'column', gap: 2 },
    small: { color: colors.secondaryText, fontSize: 14 },
  };
});

export const FormAlert = styled.p(({ theme }) => ({
  margin: 0,
  padding: '12px 14px',
  borderRadius: 8,
  backgroundColor: theme.colors.default.dangerSurface,
  color: theme.colors.default.danger,
  fontSize: 14,
}));
