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

export const Panel = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
  boxSizing: 'border-box',
  minWidth: 0,
  padding: 24,
  border: `1px solid ${theme.colors.default.border}`,
  borderRadius: 12,
  backgroundColor: theme.colors.default.surface,
  [MOBILE]: { padding: 18 },
}));

export const PanelTitle = styled.h2(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.primaryText,
  fontFamily: theme.fonts.heading,
  fontSize: 20,
  fontWeight: 700,
  lineHeight: 1.25,
}));

export const MutedText = styled.p(({ theme }) => ({
  margin: 0,
  color: theme.colors.default.secondaryText,
  fontSize: 14,
  lineHeight: 1.55,
}));

export const AdminHeader = styled.header({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 16,
});

export const AdminToolbar = styled.div({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 360px) minmax(0, 240px)',
  gap: 16,
  [MOBILE]: { gridTemplateColumns: 'minmax(0, 1fr)' },
});

export const AdminPage = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: 24,
  boxSizing: 'border-box',
  width: '100%',
  maxWidth: 1240,
  margin: '0 auto',
  padding: 32,
  [MOBILE]: { padding: 20 },
});
