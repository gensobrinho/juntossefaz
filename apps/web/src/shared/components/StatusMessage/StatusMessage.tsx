import type { ReactNode } from 'react';
import TEXTS from '@shared/i18n';
import Button from '../Button/Button';
import { MessageRoot, MessageText, MessageTitle } from './StatusMessage.styled';

export interface StatusMessageProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  children?: ReactNode;
}

export default function StatusMessage({
  title = TEXTS.errorState.title,
  description,
  onRetry,
  children,
}: StatusMessageProps) {
  return (
    <MessageRoot role={onRetry ? 'alert' : undefined}>
      <MessageTitle>{title}</MessageTitle>
      {(description || onRetry) && (
        <MessageText>{description ?? TEXTS.errorState.description}</MessageText>
      )}
      {onRetry && <Button variant="secondary" onClick={onRetry}>{TEXTS.errorState.retry}</Button>}
      {children}
    </MessageRoot>
  );
}
