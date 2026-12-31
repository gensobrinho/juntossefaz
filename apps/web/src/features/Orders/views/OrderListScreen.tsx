import { generatePath, Link } from 'react-router-dom';
import {
  Badge, Input, Pagination, Select, Spinner, StatusMessage, Table, type TableColumn,
} from '@shared/components';
import { useListParams } from '@shared/hooks';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { AdminHeader, AdminPage, AdminToolbar, MutedText, PageTitle, Panel } from '../../../shared/styles/layout';
import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import { useOrders } from '../hooks/useOrders';
import type { TOrder, TOrderStatus } from '../types/TOrder';
import { ORDER_STATUS_TONES, PAYMENT_STATUS_TONES } from '../utils/orderTones';
import { CustomerCell, OrderCell } from './styles/OrderAdmin.styled';

const { adminOrders: texts } = TEXTS;

const STATUS_OPTIONS = [
  { value: '', label: texts.allStatuses },
  ...Object.entries(texts.status).map(([value, label]) => ({ value, label })),
];

const parseStatus = (value: string): TOrderStatus | undefined =>
  (Object.keys(texts.status) as TOrderStatus[]).find((status) => status === value);

const COLUMNS: TableColumn<TOrder>[] = [
  {
    key: 'order',
    label: texts.columns.order,
    render: (order) => (
      <OrderCell>
        <Link to={generatePath(RoutesEnum.ADMIN_ORDER, { id: order.id })}>#{order.number}</Link>
        <small>{formatDateTime(order.createdAt)}</small>
      </OrderCell>
    ),
  },
  {
    key: 'customer',
    label: texts.columns.customer,
    render: (order) => (
      <CustomerCell>
        <span>{order.customer.name}</span>
        <small>{order.customer.email}</small>
      </CustomerCell>
    ),
  },
  {
    key: 'status',
    label: texts.columns.status,
    render: (order) => <Badge tone={ORDER_STATUS_TONES[order.status]}>{texts.status[order.status]}</Badge>,
  },
  {
    key: 'payment',
    label: texts.columns.payment,
    render: (order) => (
      <Badge tone={PAYMENT_STATUS_TONES[order.payment.status]}>{texts.paymentStatus[order.payment.status]}</Badge>
    ),
  },
  { key: 'total', label: texts.columns.total, align: 'right', render: (order) => formatCurrency(order.totalInCents) },
];

export default function OrderListScreen() {
  const { search, searchDraft, setSearchDraft, page, setPage, getParam, setParam } = useListParams();
  const status = parseStatus(getParam('situacao'));
  const { orders, total, limit, isLoading, error, refetch } = useOrders({
    search: search || undefined,
    status,
    page,
  });

  const renderList = () => {
    if (isLoading) {
      return <Spinner centered size={28} />;
    }
    if (error) {
      return <StatusMessage onRetry={() => void refetch()} />;
    }
    if (orders.length === 0) {
      return <MutedText>{texts.empty}</MutedText>;
    }
    return <Table caption={texts.title} columns={COLUMNS} rows={orders} getRowKey={(order) => order.id} />;
  };

  return (
    <AdminPage>
      <AdminHeader><PageTitle>{texts.title}</PageTitle></AdminHeader>
      <Panel>
        <AdminToolbar>
          <Input
            label={texts.search}
            type="search"
            placeholder={texts.searchPlaceholder}
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
          />
          <Select
            label={texts.filterStatus}
            value={status ?? ''}
            options={STATUS_OPTIONS}
            onChange={(event) => setParam('situacao', event.target.value)}
          />
        </AdminToolbar>
        {renderList()}
        <Pagination page={page} limit={limit} total={total} onPageChange={setPage} />
      </Panel>
    </AdminPage>
  );
}
