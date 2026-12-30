import styled from '@emotion/styled';
import { getButtonStyles, type ButtonVariant } from './buttonStyles';

export const StyledButton = styled.button<{ $variant: ButtonVariant; $fullWidth: boolean }>(
  ({ theme, $variant, $fullWidth }) => getButtonStyles(theme, $variant, $fullWidth),
);
