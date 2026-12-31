import { FiPlus } from 'react-icons/fi';
import { generatePath, Link } from 'react-router-dom';
import {
  Badge, ButtonLink, Input, Pagination, Spinner, StatusMessage, Table, type TableColumn,
} from '@shared/components';
import { useListParams } from '@shared/hooks';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { AdminHeader, AdminPage, AdminToolbar, MutedText, PageTitle, Panel } from '../../../../shared/styles/layout';
import { formatCurrency } from '../../../../shared/utils/format';
import { useAdminProducts } from '../../hooks/useAdminProducts';
import type { TProduct } from '../../types/TProduct';
import { ProductCell } from './styles/ProductAdmin.styled';

const { adminProducts: texts } = TEXTS;

const COLUMNS: TableColumn<TProduct>[] = [
  {
    key: 'product',
    label: texts.columns.product,
    render: (product) => (
      <ProductCell>
        {product.images[0] && <img src={product.images[0].url} alt="" width={48} height={48} />}
        <Link to={generatePath(RoutesEnum.ADMIN_PRODUCT_EDIT, { id: product.id })}>{product.name}</Link>
      </ProductCell>
    ),
  },
  { key: 'category', label: texts.columns.category, render: (product) => product.category },
  { key: 'price', label: texts.columns.price, align: 'right', render: (product) => formatCurrency(product.priceInCents) },
  {
    key: 'stock',
    label: texts.columns.stock,
    align: 'right',
    render: (product) => (product.stock === 0
      ? <Badge tone="danger">{TEXTS.catalog.soldOut}</Badge>
      : product.stock),
  },
  {
    key: 'status',
    label: texts.columns.status,
    render: (product) => (
      <Badge tone={product.status === 'active' ? 'success' : 'neutral'}>{texts.status[product.status]}</Badge>
    ),
  },
];

export default function ProductListScreen() {
  const { search, searchDraft, setSearchDraft, page, setPage } = useListParams();
  const { products, total, limit, isLoading, error, refetch } = useAdminProducts({
    search: search || undefined,
    page,
  });

  const renderList = () => {
    if (isLoading) {
      return <Spinner centered size={28} />;
    }
    if (error) {
      return <StatusMessage onRetry={() => void refetch()} />;
    }
    if (products.length === 0) {
      return <MutedText>{texts.empty}</MutedText>;
    }
    return <Table caption={texts.title} columns={COLUMNS} rows={products} getRowKey={(product) => product.id} />;
  };

  return (
    <AdminPage>
      <AdminHeader>
        <PageTitle>{texts.title}</PageTitle>
        <ButtonLink to={RoutesEnum.ADMIN_PRODUCT_CREATE}>
          <FiPlus aria-hidden="true" />
          {texts.create}
        </ButtonLink>
      </AdminHeader>
      <Panel>
        <AdminToolbar>
          <Input
            label={texts.search}
            type="search"
            placeholder={texts.searchPlaceholder}
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
          />
        </AdminToolbar>
        {renderList()}
        <Pagination page={page} limit={limit} total={total} onPageChange={setPage} />
      </Panel>
    </AdminPage>
  );
}
