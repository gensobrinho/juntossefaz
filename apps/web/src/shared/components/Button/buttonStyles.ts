import type { TTheme } from '../../theme/TTheme';
import type { ButtonProps } from './Button';

export type ButtonVariant = NonNullable<ButtonProps['variant']>;

export const getButtonStyles = (theme: TTheme, variant: ButtonVariant, fullWidth: boolean) => {
  const colors = theme.colors.default;
  const variants = {
    primary: {
      background: colors.accent,
      border: colors.accent,
      text: colors.onAccent,
      hover: colors.accentHover,
    },
    secondary: {
      background: colors.surface,
      border: colors.border,
      text: colors.primaryText,
      hover: colors.disabledBg,
    },
    danger: {
      background: colors.surface,
      border: colors.danger,
      text: colors.danger,
      hover: colors.dangerSurface,
    },
  };
  const palette = variants[variant];

  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxSizing: 'border-box' as const,
    minHeight: 44,
    width: fullWidth ? '100%' : 'auto',
    padding: '10px 18px',
    borderRadius: 8,
    border: `1px solid ${palette.border}`,
    backgroundColor: palette.background,
    color: palette.text,
    fontFamily: 'inherit',
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 1.25,
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, border-color 150ms ease',
    '&:hover:not(:disabled)': {
      backgroundColor: palette.hover,
      borderColor: palette.border,
    },
    '&:focus': { outline: 'none' },
    '&:focus-visible': {
      outline: `2px solid ${colors.focus}`,
      outlineOffset: 3,
    },
    '&:disabled': {
      backgroundColor: colors.disabledBg,
      borderColor: colors.border,
      color: colors.secondaryText,
      cursor: 'not-allowed',
    },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  };
};
