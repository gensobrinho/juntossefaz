import type { TPaginated } from '../types/TPaginated';

export function paginate<T>(items: T[], page: number, limit: number): TPaginated<T> {
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    page,
    limit,
    total: items.length,
    hasMore: start + limit < items.length,
  };
}
