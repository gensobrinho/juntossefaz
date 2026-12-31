import styled from '@emotion/styled';

const NARROW = '@container (max-width: 700px)';

export const TableContainer = styled.div({ containerType: 'inline-size' });

export const StyledTable = styled.table(({ theme }) => {
  const colors = theme.colors.default;

  return {
    width: '100%',
    borderCollapse: 'collapse',
    color: colors.primaryText,
    fontSize: 14,
    caption: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      clipPath: 'inset(50%)',
    },
    'th, td': { padding: '14px 12px', textAlign: 'left', verticalAlign: 'middle' },
    'th[data-align="right"], td[data-align="right"]': {
      textAlign: 'right',
      fontVariantNumeric: 'tabular-nums',
    },
    th: { color: colors.secondaryText, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' },
    'tbody tr': { borderTop: `1px solid ${colors.border}` },
    [NARROW]: {
      '&, tbody, tr, td': { display: 'block' },
      thead: { display: 'none' },
      'tbody tr': { padding: '12px 0' },
      'tbody tr:first-of-type': { borderTop: 0 },
      'td, td[data-align="right"]': {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '6px 0',
        textAlign: 'right',
      },
      'td::before': { content: 'attr(data-label)', color: colors.secondaryText, fontSize: 13 },
      'td:first-of-type': { justifyContent: 'flex-start', textAlign: 'left' },
      'td:first-of-type::before': { content: 'none' },
    },
  };
});
