import Button from '../Button/Button';
import TEXTS from '@shared/i18n';
import { PageStatus, PaginationRoot } from './Pagination.styled';

export interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, limit, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  if (totalPages <= 1) {
    return null;
  }

  return (
    <PaginationRoot aria-label={TEXTS.pagination.label}>
      <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        {TEXTS.pagination.previous}
      </Button>
      <PageStatus aria-live="polite">{TEXTS.pagination.status(page, totalPages)}</PageStatus>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        {TEXTS.pagination.next}
      </Button>
    </PaginationRoot>
  );
}
