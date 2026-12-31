import styled from '@emotion/styled';

const AXIS_WIDTH = 72;

export const ChartRoot = styled.div(({ theme }) => ({
  color: theme.colors.default.secondaryText,
  fontSize: 13,
  summary: { width: 'fit-content', marginTop: 12, padding: '10px 0', fontSize: 14, cursor: 'pointer' },
  'summary:focus-visible': { outline: `2px solid ${theme.colors.default.focus}` },
}));

export const ChartArea = styled.div({
  position: 'relative',
  display: 'flex',
  alignItems: 'stretch',
  height: 220,
  marginTop: 12,
  marginLeft: AXIS_WIDTH,
});

export const GridLine = styled.div(({ theme }) => ({
  position: 'absolute',
  left: 0,
  right: 0,
  height: 1,
  backgroundColor: theme.colors.default.border,
  span: {
    position: 'absolute',
    right: 'calc(100% + 10px)',
    top: -10,
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
  },
}));

export const BarSlot = styled.div({
  position: 'relative',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  flex: 1,
  minWidth: 0,
  padding: '0 1px',
});

export const Bar = styled.div<{ $isActive: boolean }>(({ theme, $isActive }) => ({
  width: '100%',
  maxWidth: 24,
  borderRadius: '4px 4px 0 0',
  backgroundColor: $isActive ? theme.colors.default.accentHover : theme.colors.default.accent,
}));

export const Tooltip = styled.div(({ theme }) => ({
  position: 'absolute',
  zIndex: 1,
  display: 'flex',
  flexDirection: 'column',
  padding: '8px 12px',
  borderRadius: 8,
  backgroundColor: theme.colors.default.primary,
  color: theme.colors.default.onAccent,
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
  transform: 'translateX(-50%)',
  strong: { fontSize: 15 },
}));

export const AxisLabels = styled.div({
  display: 'flex',
  height: 20,
  marginTop: 8,
  marginLeft: AXIS_WIDTH,
  fontVariantNumeric: 'tabular-nums',
  span: { position: 'relative', flex: 1, minWidth: 0 },
  b: { position: 'absolute', left: '50%', fontWeight: 400, transform: 'translateX(-50%)' },
});
