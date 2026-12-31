import styled from '@emotion/styled';
import { MOBILE } from '../../../../../shared/styles/layout';

export const ProductCell = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  img: { width: 48, height: 48, flexShrink: 0, borderRadius: 8, objectFit: 'cover' },
  a: { padding: '10px 0', color: theme.colors.default.primaryText, fontWeight: 600, textUnderlineOffset: 3 },
}));

export const FormLayout = styled.form({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.7fr) minmax(0, 1fr)',
  alignItems: 'start',
  gap: 24,
  '@media (max-width: 1080px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
});

export const FormColumn = styled.div({ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 });

export const FormRow = styled.div({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 18,
  [MOBILE]: { gridTemplateColumns: 'minmax(0, 1fr)' },
});

export const ImageList = styled.ul({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
  gap: 16,
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

export const ImageItem = styled.li(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  padding: 12,
  border: `1px solid ${theme.colors.default.border}`,
  borderRadius: 10,
  '& > img': { width: '100%', aspectRatio: '1', borderRadius: 6, objectFit: 'cover' },
}));

export const ImageActions = styled.div({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  gap: 8,
  '& > span': { alignSelf: 'flex-start' },
});

export const FileInput = styled.input({
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
});

export const FieldError = styled.p(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.danger,
  fontSize: 14,
}));

export const FormActions = styled.div({ display: 'flex', flexDirection: 'column', gap: 12 });
