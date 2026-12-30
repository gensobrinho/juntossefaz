import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { getButtonStyles, type ButtonVariant } from '../Button/buttonStyles';

export const StyledButtonLink = styled(Link, {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})<{ $variant: ButtonVariant; $fullWidth: boolean }>(
  ({ theme, $variant, $fullWidth }) => getButtonStyles(theme, $variant, $fullWidth),
);
