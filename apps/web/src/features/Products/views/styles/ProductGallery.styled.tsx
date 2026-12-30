import styled from '@emotion/styled';

export const GalleryRoot = styled.section({ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 });

export const MainImage = styled.div(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  overflow: 'hidden',
  aspectRatio: '1',
  borderRadius: 16,
  backgroundColor: theme.colors.default.disabledBg,
  color: theme.colors.default.secondaryText,
  img: { width: '100%', height: '100%', objectFit: 'cover' },
}));

export const Thumbnails = styled.div({ display: 'flex', flexWrap: 'wrap', gap: 10 });

export const Thumbnail = styled.button(({ theme }) => ({
  overflow: 'hidden',
  width: 72,
  height: 72,
  padding: 0,
  border: `2px solid ${theme.colors.default.border}`,
  borderRadius: 10,
  background: 'none',
  cursor: 'pointer',
  '&[aria-pressed="true"]': { borderColor: theme.colors.default.accent },
  '&:focus-visible': { outline: `2px solid ${theme.colors.default.focus}`, outlineOffset: 2 },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
}));
