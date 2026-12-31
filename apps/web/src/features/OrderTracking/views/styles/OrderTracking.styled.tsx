import styled from '@emotion/styled';
import { MOBILE } from '../../../../shared/styles/layout';

export const Steps = styled.ol({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  [MOBILE]: { gridTemplateColumns: 'minmax(0, 1fr)' },
});

export const Step = styled.li<{ $isDone: boolean }>(({ theme, $isDone }) => ({
  paddingTop: 10,
  borderTop: `4px solid ${$isDone ? theme.colors.default.accent : theme.colors.default.border}`,
  color: $isDone ? theme.colors.default.primaryText : theme.colors.default.secondaryText,
  fontSize: 15,
  '&[aria-current]': { fontWeight: 700 },
  [MOBILE]: {
    padding: '6px 0 6px 14px',
    borderTop: 0,
    borderLeft: `4px solid ${$isDone ? theme.colors.default.accent : theme.colors.default.border}`,
  },
}));
