import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { MOBILE } from '../../../../shared/styles/layout';

export const Grid = styled.ul({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: '40px 24px',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  [MOBILE]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '28px 14px' },
});

export const CardRoot = styled.article(({ theme }) => ({
  position: 'relative',
  boxSizing: 'border-box',
  height: '100%',
  borderRadius: 12,
  outline: '2px solid transparent',
  outlineOffset: 8,
  transition: 'outline-color 150ms ease',
  '&:has(a:focus-visible)': { outlineColor: theme.colors.default.focus },
  '@media (hover: hover)': { '&:hover': { outlineColor: theme.colors.default.accent } },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
}));

export const CardImage = styled.div(({ theme }) => ({
  position: 'relative',
  overflow: 'hidden',
  aspectRatio: '1',
  borderRadius: 12,
  backgroundColor: theme.colors.default.disabledBg,
  img: { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
}));

export const SoldOutTag = styled.div({ position: 'absolute', left: 12, top: 12 });

export const CardName = styled.h3({
  margin: '14px 0 4px',
  fontSize: 16,
  fontWeight: 500,
  lineHeight: 1.35,
});

export const CardLink = styled(Link)(({ theme }) => ({
  color: theme.colors.default.primaryText,
  textDecoration: 'none',
  '&::after': { content: '""', position: 'absolute', inset: 0 },
  '&:focus': { outline: 'none' },
}));

export const CardPrice = styled.p(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.primaryText,
  fontSize: 17,
  fontWeight: 700,
  fontVariantNumeric: 'tabular-nums',
}));
