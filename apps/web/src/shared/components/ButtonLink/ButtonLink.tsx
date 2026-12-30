import type { LinkProps } from 'react-router-dom';
import type { ButtonProps } from '../Button/Button';
import { StyledButtonLink } from './ButtonLink.styled';

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonProps['variant'];
  fullWidth?: boolean;
}

export default function ButtonLink({
  variant = 'primary',
  fullWidth = false,
  ...props
}: ButtonLinkProps) {
  return <StyledButtonLink {...props} $variant={variant} $fullWidth={fullWidth} />;
}
