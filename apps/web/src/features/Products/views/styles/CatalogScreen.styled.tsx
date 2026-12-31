import styled from '@emotion/styled';
import { MOBILE } from '../../../../shared/styles/layout';

export const CatalogPage = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: 32,
  padding: '48px 0 96px',
  [MOBILE]: { gap: 24, padding: '28px 0 64px' },
});

export const CatalogHeader = styled.header(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 16,
  p: { margin: 0, color: theme.colors.default.secondaryText, fontSize: 15 },
}));

export const Filters = styled.form({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)',
  gap: 16,
  [MOBILE]: {
    gridTemplateColumns: '1fr 1fr',
    '& > :first-of-type': { gridColumn: '1 / -1' },
  },
});

export const Results = styled.div<{ $isUpdating: boolean }>(({ $isUpdating }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 48,
  opacity: $isUpdating ? 0.55 : 1,
  transition: 'opacity 150ms ease',
}));
