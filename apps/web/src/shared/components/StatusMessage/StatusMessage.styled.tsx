import styled from '@emotion/styled';

export const MessageRoot = styled.div({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 12,
  padding: '40px 0',
});

export const MessageTitle = styled.h2(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.primaryText,
  fontFamily: theme.fonts.heading,
  fontSize: 24,
  lineHeight: 1.2,
}));

export const MessageText = styled.p(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.secondaryText,
  fontSize: 15,
}));
