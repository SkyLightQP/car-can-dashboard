import { Bar, BarChart, LabelList, Rectangle, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import type { BarShapeProps } from 'recharts';

import { ChartFrame } from '@/components/ChartFrame';
import { axisProps, barFill } from '@/components/charts/chart-theme';

export interface PeakBarRow {
  label: string;
  value: number;
  valueText: string;
  tooltipText: string;
}

interface PeakBarShapeProps extends Omit<BarShapeProps, 'payload'> {
  payload?: PeakBarRow;
}

interface PeakBarChartProps {
  rows: PeakBarRow[];
  label: string;
  className: string;
  maxBarSize?: number;
}

export function PeakBarChart({ rows, label, className, maxBarSize = 40 }: PeakBarChartProps) {
  const peak = Math.max(0, ...rows.map((row) => row.value));

  const renderBar = ({ payload, ...rest }: PeakBarShapeProps) => (
    <Rectangle {...rest} fill={barFill(peak > 0 && payload?.value === peak)} radius={6} />
  );

  return (
    <ChartFrame className={className} label={label}>
      <ResponsiveContainer height="100%" width="100%">
        <BarChart data={rows} margin={{ top: 20, right: 0, bottom: 0, left: 0 }}>
          <XAxis {...axisProps} dataKey="label" interval={0} />
          <Tooltip
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as PeakBarRow | undefined;
              if (!active || !row) return null;
              return (
                <div className="flex flex-col rounded-xl bg-[var(--overlay)] px-3 py-2 shadow-[var(--overlay-shadow)]">
                  <span className="text-[11px] text-[var(--muted)]">{row.label}</span>
                  <span className="text-[13px] font-semibold tabular-nums">{row.tooltipText}</span>
                </div>
              );
            }}
            cursor={{ fill: 'var(--foreground)', fillOpacity: 0.04, radius: 8 }}
          />
          <Bar dataKey="value" maxBarSize={maxBarSize} minPointSize={2} shape={renderBar}>
            <LabelList dataKey="valueText" fill="var(--muted)" fontSize={11} position="top" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
