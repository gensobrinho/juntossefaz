import { FiSearch } from 'react-icons/fi';
import { Button, InputWithIcon, Pagination, Select, Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { Container, PageTitle } from '../../../shared/styles/layout';
import { useCatalog } from '../hooks/useCatalog';
import { useCatalogFilters } from '../hooks/useCatalogFilters';
import { useCategories } from '../hooks/useCategories';
import ProductGrid from './ProductGrid';
import { CatalogHeader, CatalogPage, Filters, Results } from './styles/CatalogScreen.styled';

const SORT_OPTIONS = Object.entries(TEXTS.catalog.sortOptions).map(([value, label]) => ({ value, label }));

export default function CatalogScreen() {
  const {
    search, searchDraft, setSearchDraft, category, setCategory, sort, setSort, page, setPage, clearFilters,
  } = useCatalogFilters();
  const { categories } = useCategories();
  const { products, total, limit, isLoading, isUpdating, error, refetch } = useCatalog({
    search: search || undefined,
    category: category || undefined,
    sort,
    page,
  });

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo(0, 0);
  };

  const renderResults = () => {
    if (isLoading) {
      return <Spinner centered size={28} />;
    }
    if (error) {
      return <StatusMessage onRetry={() => void refetch()} />;
    }
    if (products.length === 0) {
      return (
        <StatusMessage title={TEXTS.catalog.empty} description={TEXTS.catalog.emptyHint}>
          <Button variant="secondary" onClick={clearFilters}>{TEXTS.catalog.clearFilters}</Button>
        </StatusMessage>
      );
    }
    return (
      <>
        <ProductGrid products={products} headingLevel="h2" />
        <Pagination page={page} limit={limit} total={total} onPageChange={handlePageChange} />
      </>
    );
  };

  return (
    <Container>
      <CatalogPage>
        <CatalogHeader>
          <PageTitle>{TEXTS.catalog.title}</PageTitle>
          <p aria-live="polite">{!isLoading && !error && TEXTS.catalog.results(total)}</p>
        </CatalogHeader>

        <Filters role="search" onSubmit={(event) => event.preventDefault()}>
          <InputWithIcon
            label={TEXTS.catalog.search}
            icon={<FiSearch aria-hidden="true" />}
            iconAriaLabel={TEXTS.catalog.search}
            placeholder={TEXTS.catalog.searchPlaceholder}
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
          />
          <Select
            label={TEXTS.catalog.category}
            value={category}
            options={[
              { value: '', label: TEXTS.catalog.allCategories },
              ...categories.map((item) => ({ value: item, label: item })),
            ]}
            onChange={(event) => setCategory(event.target.value)}
          />
          <Select
            label={TEXTS.catalog.sort}
            value={sort}
            options={SORT_OPTIONS}
            onChange={(event) => setSort(event.target.value)}
          />
        </Filters>

        <Results $isUpdating={isUpdating} aria-busy={isUpdating}>{renderResults()}</Results>
      </CatalogPage>
    </Container>
  );
}
