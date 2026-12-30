import styled from '@emotion/styled';

export const MOBILE = '@media (max-width: 760px)';

export const Container = styled.div({
  boxSizing: 'border-box',
  width: '100%',
  maxWidth: 1240,
  margin: '0 auto',
  padding: '0 32px',
  [MOBILE]: { padding: '0 20px' },
});

export const PageTitle = styled.h1(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.primaryText,
  fontFamily: theme.fonts.heading,
  fontSize: 'clamp(30px, 4vw, 42px)',
  fontWeight: 700,
  lineHeight: 1.1,
}));

export const SectionTitle = styled.h2(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.primaryText,
  fontFamily: theme.fonts.heading,
  fontSize: 'clamp(26px, 3vw, 36px)',
  fontWeight: 700,
  lineHeight: 1.15,
}));
