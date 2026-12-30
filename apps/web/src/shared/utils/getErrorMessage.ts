import { getApiErrorBody } from '../api/apiError';

export function getErrorMessage(error: unknown, fallback: string): string {
  return getApiErrorBody(error)?.message ?? fallback;
}
