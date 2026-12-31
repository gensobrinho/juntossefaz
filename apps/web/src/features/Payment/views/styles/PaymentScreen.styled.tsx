import styled from '@emotion/styled';
import { MOBILE } from '../../../../shared/styles/layout';

export const PaymentPage = styled.div({
  padding: '48px 0 96px',
  [MOBILE]: { padding: '28px 0 64px' },
});

export const PaymentLayout = styled.div({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)',
  alignItems: 'start',
  gap: 56,
  '@media (max-width: 960px)': { gridTemplateColumns: 'minmax(0, 1fr)', gap: 36 },
});

export const PaymentColumn = styled.div({ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 });

export const OrderNumber = styled.p(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.secondaryText,
  fontSize: 16,
  fontWeight: 600,
}));

export const StatusText = styled.p(({ theme }) => ({
  margin: '10px 0 0',
  maxWidth: '56ch',
  color: theme.colors.default.secondaryText,
  fontSize: 17,
}));

export const StatusIcon = styled.div<{ $tone: 'success' | 'danger' | 'neutral' }>(({ theme, $tone }) => {
  const colors = theme.colors.default;
  const tones = {
    success: [colors.successSurface, colors.success],
    danger: [colors.dangerSurface, colors.danger],
    neutral: [colors.disabledBg, colors.secondaryText],
  };
  const [backgroundColor, color] = tones[$tone];
  return {
    display: 'grid',
    placeItems: 'center',
    width: 72,
    height: 72,
    borderRadius: '50%',
    backgroundColor,
    color,
    svg: { width: 34, height: 34 },
  };
});

export const Countdown = styled.p(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  gap: 12,
  margin: 0,
  color: theme.colors.default.primaryText,
  fontSize: 16,
  strong: { fontSize: 28, fontVariantNumeric: 'tabular-nums' },
}));

export const PixArea = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: 28,
  '& > div:last-of-type': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  [MOBILE]: {
    flexDirection: 'column',
    alignItems: 'stretch',
    '& > div:last-of-type': { alignItems: 'stretch' },
  },
});

export const QrFrame = styled.div(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  padding: 16,
  border: `1px solid ${theme.colors.default.border}`,
  borderRadius: 12,
  backgroundColor: '#FFFFFF',
}));

export const PixCode = styled.textarea(({ theme }) => ({
  boxSizing: 'border-box',
  width: '100%',
  padding: 12,
  border: `1px solid ${theme.colors.default.border}`,
  borderRadius: 8,
  backgroundColor: theme.colors.default.bg,
  color: theme.colors.default.primaryText,
  fontSize: 15,
  lineHeight: 1.5,
  overflowWrap: 'anywhere',
  resize: 'none',
  '&:focus': { outline: `2px solid ${theme.colors.default.focus}`, outlineOffset: 2 },
}));

export const Waiting = styled.p(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  margin: 0,
  color: theme.colors.default.secondaryText,
  fontSize: 15,
}));

export const ConfirmHint = styled.p(({ theme }) => ({
  margin: '10px 0 0',
  color: theme.colors.default.secondaryText,
  fontSize: 14,
}));

export const TestCards = styled.div(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 10,
  color: theme.colors.default.primaryText,
  p: { flexBasis: '100%', margin: 0, fontSize: 15 },
}));

export const Actions = styled.div({ display: 'flex', flexWrap: 'wrap', gap: 12 });

export const SimulatorRoot = styled.section(({ theme }) => ({
  padding: 20,
  border: `1px dashed ${theme.colors.default.warning}`,
  borderRadius: 12,
  backgroundColor: theme.colors.default.warningSurface,
  color: theme.colors.default.warning,
  h2: { margin: 0, fontSize: 16 },
  p: { margin: '4px 0 16px', fontSize: 15 },
}));

export const SimulatorActions = styled.div({ display: 'flex', flexWrap: 'wrap', gap: 10 });
