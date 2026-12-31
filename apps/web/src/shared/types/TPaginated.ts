export type TPaginated<T> = {
  data: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};
