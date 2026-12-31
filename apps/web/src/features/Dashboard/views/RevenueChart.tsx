import { useState } from 'react';
import { Table } from '@shared/components';
import TEXTS from '@shared/i18n';
import { MutedText } from '../../../shared/styles/layout';
import { formatCurrency } from '../../../shared/utils/format';
import type { TDailyRevenue } from '../types/TDashboard';
import { AxisLabels, Bar, BarSlot, ChartArea, ChartRoot, GridLine, Tooltip } from './styles/RevenueChart.styled';

const { dashboard: texts } = TEXTS;
const GRID_STEPS = [0, 0.5, 1];
const MAX_AXIS_LABELS = 7;

const formatDay = (date: string) => date.split('-').slice(1).reverse().join('/');

function getAxisMax(value: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 4, 10].find((factor) => value <= factor * magnitude) ?? 10;
  return step * magnitude;
}

export default function RevenueChart({ data }: { data: TDailyRevenue[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const highest = Math.max(...data.map((day) => day.revenueInCents));

  if (highest <= 0) {
    return <MutedText>{texts.noRevenue}</MutedText>;
  }

  const axisMax = getAxisMax(highest);
  const labelStep = Math.ceil(data.length / MAX_AXIS_LABELS);
  const active = activeIndex === null ? null : data[activeIndex];

  return (
    <ChartRoot>
      <ChartArea role="img" aria-label={texts.chartLabel} onMouseLeave={() => setActiveIndex(null)}>
        {GRID_STEPS.map((step) => (
          <GridLine key={step} style={{ bottom: `${step * 100}%` }}>
            <span>{formatCurrency(axisMax * step).replace(/,00$/, '')}</span>
          </GridLine>
        ))}
        {data.map((day, index) => (
          <BarSlot key={day.date} onMouseEnter={() => setActiveIndex(index)} onClick={() => setActiveIndex(index)}>
            <Bar
              $isActive={index === activeIndex}
              style={{ height: `${(day.revenueInCents / axisMax) * 100}%` }}
            />
          </BarSlot>
        ))}
        {active && activeIndex !== null && (
          <Tooltip
            style={{
              left: `clamp(80px, ${((activeIndex + 0.5) / data.length) * 100}%, calc(100% - 80px))`,
              bottom: `calc(${(active.revenueInCents / axisMax) * 100}% + 10px)`,
            }}
          >
            <strong>{formatCurrency(active.revenueInCents)}</strong>
            <span>{formatDay(active.date)}, {texts.ordersCount(active.orders)}</span>
          </Tooltip>
        )}
      </ChartArea>
      <AxisLabels aria-hidden="true">
        {data.map((day, index) => (
          <span key={day.date}>{(data.length - 1 - index) % labelStep === 0 && <b>{formatDay(day.date)}</b>}</span>
        ))}
      </AxisLabels>
      <details>
        <summary>{texts.showTable}</summary>
        <Table
          caption={texts.chartTitle}
          rows={data}
          getRowKey={(day) => day.date}
          columns={[
            { key: 'day', label: texts.day, render: (day) => formatDay(day.date) },
            { key: 'orders', label: texts.orders, align: 'right', render: (day) => day.orders },
            { key: 'revenue', label: texts.revenue, align: 'right', render: (day) => formatCurrency(day.revenueInCents) },
          ]}
        />
      </details>
    </ChartRoot>
  );
}
