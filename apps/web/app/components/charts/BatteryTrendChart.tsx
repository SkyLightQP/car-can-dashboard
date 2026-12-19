import { Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TooltipValueType } from 'recharts';

import { ChartFrame } from '@/components/ChartFrame';
import { axisProps, tooltipContentStyle, tooltipItemStyle, tooltipLabelStyle } from '@/components/charts/chart-theme';
import type { BatteryHistoryPoint } from '@car-can-collector/domain/types/dashboard';
import { BATTERY_CHECK_VOLTAGE } from '@car-can-collector/domain/vehicle-readings';

const DOMAIN_PADDING_VOLTAGE = 0.3;

export function BatteryTrendChart({ data }: { data: BatteryHistoryPoint[] }) {
  return (
    <ChartFrame className="h-[150px] sm:h-[180px]" label="최근 7일 배터리 전압 추이 차트">
      <ResponsiveContainer height="100%" width="100%">
        <LineChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 8 }}>
          <XAxis {...axisProps} dataKey="label" interval={0} padding={{ left: 16, right: 16 }} />
          <YAxis
            domain={[
              (dataMin: number) => Math.min(dataMin, BATTERY_CHECK_VOLTAGE) - DOMAIN_PADDING_VOLTAGE,
              (dataMax: number) => Math.max(dataMax, BATTERY_CHECK_VOLTAGE) + DOMAIN_PADDING_VOLTAGE,
            ]}
            hide
          />
          <ReferenceLine
            label={{
              value: `${BATTERY_CHECK_VOLTAGE}V`,
              position: 'insideTopRight',
              fill: 'var(--danger)',
              fontSize: 11,
            }}
            stroke="var(--danger)"
            strokeDasharray="4 4"
            strokeOpacity={0.6}
            y={BATTERY_CHECK_VOLTAGE}
          />
          <Tooltip
            contentStyle={tooltipContentStyle}
            cursor={{ stroke: 'var(--chart-grid)', strokeDasharray: '4 4' }}
            formatter={(value: TooltipValueType | undefined) => [`${value} V`, '전압']}
            itemStyle={tooltipItemStyle}
            labelStyle={tooltipLabelStyle}
          />
          <Line
            activeDot={{ r: 5, strokeWidth: 0 }}
            dataKey="voltage"
            dot={{ r: 3, strokeWidth: 0, fill: 'var(--accent)' }}
            stroke="var(--accent)"
            strokeLinecap="round"
            strokeWidth={3}
            type="monotone"
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
