import { useState } from 'react';
import { generatePath, Link } from 'react-router-dom';
import { Badge, Select, Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { useAuthState } from '@features/Auth/hooks/useAuthState';
import { ORDER_STATUS_TONES } from '@features/Orders/utils/orderTones';
import { AdminHeader, AdminPage, MutedText, PageTitle, Panel, PanelTitle } from '../../../shared/styles/layout';
import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import { useDashboard } from '../hooks/useDashboard';
import type { TDashboard, TDashboardPeriod } from '../types/TDashboard';
import RevenueChart from './RevenueChart';
import { Metrics, PanelGrid, PeriodField, Rows } from './styles/DashboardScreen.styled';

const { dashboard: texts } = TEXTS;
const PERIOD_OPTIONS = Object.entries(texts.periods).map(([value, label]) => ({ value, label }));

function DashboardContent({ dashboard }: { dashboard: TDashboard }) {
  return (
    <>
      <Panel>
        <Metrics>
          <div data-main>
            <dt>{texts.revenue}</dt>
            <dd>{formatCurrency(dashboard.revenueInCents)}</dd>
          </div>
          <div>
            <dt>{texts.paidOrders}</dt>
            <dd>{dashboard.paidOrders}</dd>
          </div>
          <div>
            <dt>{texts.averageTicket}</dt>
            <dd>{formatCurrency(dashboard.averageTicketInCents)}</dd>
          </div>
        </Metrics>
        <PanelTitle>{texts.chartTitle}</PanelTitle>
        <RevenueChart data={dashboard.dailyRevenue} />
        <MutedText>{texts.revenueNote}</MutedText>
      </Panel>

      <PanelGrid>
        <Panel>
          <PanelTitle>{texts.toHandle}</PanelTitle>
          {dashboard.ordersToHandle.length === 0 ? <MutedText>{texts.nothingToHandle}</MutedText> : (
            <Rows>
              {dashboard.ordersToHandle.map((order) => (
                <li key={order.id}>
                  <div>
                    <Link to={generatePath(RoutesEnum.ADMIN_ORDER, { id: order.id })}>
                      #{order.number}, {order.customerName}
                    </Link>
                    <small>{formatDateTime(order.createdAt)}, {formatCurrency(order.totalInCents)}</small>
                  </div>
                  <Badge tone={ORDER_STATUS_TONES[order.status]}>{TEXTS.adminOrders.status[order.status]}</Badge>
                </li>
              ))}
            </Rows>
          )}
          <Link to={RoutesEnum.ADMIN_ORDERS}>{texts.seeOrders}</Link>
        </Panel>

        <Panel>
          <PanelTitle>{texts.topProducts}</PanelTitle>
          {dashboard.topProducts.length === 0 ? <MutedText>{texts.noRevenue}</MutedText> : (
            <Rows>
              {dashboard.topProducts.map((product) => (
                <li key={product.productId}>
                  <span>{product.name}</span>
                  <strong>{texts.units(product.quantity)}</strong>
                </li>
              ))}
            </Rows>
          )}
        </Panel>

        <Panel>
          <PanelTitle>{texts.lowStock}</PanelTitle>
          {dashboard.lowStock.length === 0 ? <MutedText>{texts.noLowStock}</MutedText> : (
            <Rows>
              {dashboard.lowStock.map((product) => (
                <li key={product.id}>
                  <Link to={generatePath(RoutesEnum.ADMIN_PRODUCT_EDIT, { id: product.id })}>{product.name}</Link>
                  <Badge tone={product.stock === 0 ? 'danger' : 'warning'}>
                    {product.stock === 0 ? TEXTS.catalog.soldOut : texts.units(product.stock)}
                  </Badge>
                </li>
              ))}
            </Rows>
          )}
        </Panel>
      </PanelGrid>
    </>
  );
}

export default function DashboardScreen() {
  const [period, setPeriod] = useState<TDashboardPeriod>(30);
  const { user } = useAuthState();
  const { dashboard, error, refetch } = useDashboard(period);

  const renderContent = () => {
    if (dashboard) {
      return <DashboardContent dashboard={dashboard} />;
    }
    return error ? <StatusMessage onRetry={() => void refetch()} /> : <Spinner centered size={28} />;
  };

  return (
    <AdminPage>
      <AdminHeader>
        <div>
          <PageTitle>{texts.title}</PageTitle>
          {user && <MutedText>{texts.welcome(user.name)}</MutedText>}
        </div>
        <PeriodField>
          <Select
            label={texts.period}
            value={String(period)}
            options={PERIOD_OPTIONS}
            onChange={(event) => setPeriod(Number(event.target.value) as TDashboardPeriod)}
          />
        </PeriodField>
      </AdminHeader>
      {renderContent()}
    </AdminPage>
  );
}
