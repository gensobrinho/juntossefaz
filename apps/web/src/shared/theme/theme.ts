import type { TColors, TTheme } from './TTheme';

const colors: TColors = {
  surface: '#FFFFFF',
  accent: '#1F35C7',
  accentHover: '#182AA0',
  accentBorder: '#A9B4F0',
  accentSurface: '#EDF0FE',
  onAccent: '#FFFFFF',
  focus: '#1F35C7',
  success: '#17663F',
  successSurface: '#E2F3E9',
  warning: '#7A4B00',
  warningSurface: '#FDF0D2',
  danger: '#B4232C',
  dangerSurface: '#FFF1F2',
  disabledBg: '#EDEFF5',
  bg: '#F5F6FA',
  primary: '#12163A',
  primaryText: '#12163A',
  secondaryText: '#565B78',
  border: '#DCDFEA',
  grey: '#8A8FA8',
  lightBlue: '#DCE6FB',
  lightPink: '#F7E1E7',
  yellow: '#F7E7A8',
  lightGreen: '#DDEFE5',
};

export const theme: TTheme = {
  colors: { default: colors, light: colors, dark: colors },
  fonts: {
    heading: "'Bricolage Grotesque Variable', 'Inter Variable', sans-serif",
  },
};
