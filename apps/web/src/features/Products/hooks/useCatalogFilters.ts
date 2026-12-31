import { useListParams } from '@shared/hooks';
import type { TProductSort } from '../types/TProduct';

const DEFAULT_SORT: TProductSort = 'recent';
const SORTS: TProductSort[] = ['recent', 'price-asc', 'price-desc', 'name'];

export function useCatalogFilters() {
  const { getParam, setParam, clearParams, ...listParams } = useListParams();

  return {
    ...listParams,
    category: getParam('categoria'),
    setCategory: (category: string) => setParam('categoria', category),
    sort: SORTS.find((sort) => sort === getParam('ordem')) ?? DEFAULT_SORT,
    setSort: (sort: string) => setParam('ordem', sort === DEFAULT_SORT ? '' : sort),
    clearFilters: clearParams,
  };
}
