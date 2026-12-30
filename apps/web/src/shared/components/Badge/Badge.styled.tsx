import styled from '@emotion/styled';
import type { BadgeTone } from './Badge';

export const StyledBadge = styled.span<{ $tone: BadgeTone }>(({ theme, $tone }) => {
  const colors = theme.colors.default;
  const tones: Record<BadgeTone, { background: string; color: string }> = {
    neutral: { background: colors.disabledBg, color: colors.secondaryText },
    info: { background: colors.accentSurface, color: colors.accentHover },
    success: { background: colors.successSurface, color: colors.success },
    warning: { background: colors.warningSurface, color: colors.warning },
    danger: { background: colors.dangerSurface, color: colors.danger },
  };

  return {
    ...tones[$tone],
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.4,
    whiteSpace: 'nowrap',
  };
});
