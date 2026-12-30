import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { TProductSort } from '../types/TProduct';

const SEARCH_DELAY_MS = 300;
const DEFAULT_SORT: TProductSort = 'recent';
const SORTS: TProductSort[] = ['recent', 'price-asc', 'price-desc', 'name'];

export function useCatalogFilters() {
  const [params, setParams] = useSearchParams();
  const search = params.get('busca') ?? '';
  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    setSearchDraft((draft) => (draft.trim() === search ? draft : search));
  }, [search]);

  useEffect(() => {
    const nextSearch = searchDraft.trim();
    if (nextSearch === search) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setParams((current) => {
        const next = new URLSearchParams(current);
        next.delete('pagina');
        next.delete('busca');
        if (nextSearch) {
          next.set('busca', nextSearch);
        }
        return next;
      }, { replace: true });
    }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [searchDraft, search, setParams]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.delete('pagina');
    next.delete(key);
    if (value) {
      next.set(key, value);
    }
    setParams(next);
  };

  return {
    search,
    searchDraft,
    setSearchDraft,
    category: params.get('categoria') ?? '',
    setCategory: (category: string) => setParam('categoria', category),
    sort: SORTS.find((sort) => sort === params.get('ordem')) ?? DEFAULT_SORT,
    setSort: (sort: string) => setParam('ordem', sort === DEFAULT_SORT ? '' : sort),
    page: Math.max(1, Math.trunc(Number(params.get('pagina'))) || 1),
    setPage: (page: number) => setParam('pagina', page > 1 ? String(page) : ''),
    clearFilters: () => setParams({}),
  };
}
