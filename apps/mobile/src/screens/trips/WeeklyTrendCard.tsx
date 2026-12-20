import { formatOneDecimal, RECENT_WEEKS, weeklyTrendDistanceKm } from '@car-can-collector/domain/trip-stats';
import type { WeeklyPoint } from '@car-can-collector/domain/types/dashboard';

import { ChartCard } from '@/components/ChartCard';
import { PeakBarChart } from '@/components/charts/PeakBarChart';
import { CHART_HEIGHT_CLASS } from '@/screens/trips/weekly-trend-chart-height';

export function WeeklyTrendCard({ weeklyTrend }: { weeklyTrend: WeeklyPoint[] }) {
  const weeklyTotalKm = weeklyTrendDistanceKm(weeklyTrend);

  return (
    <ChartCard
      caption={`최근 ${RECENT_WEEKS}주 합계`}
      title="주간 추이"
      unit="km"
      value={Math.round(weeklyTotalKm).toLocaleString('ko-KR')}
    >
      <PeakBarChart
        className={CHART_HEIGHT_CLASS}
        label={`최근 ${RECENT_WEEKS}주 주간 주행거리 차트`}
        maxBarSize={56}
        rows={weeklyTrend.map((week) => ({
          label: week.weekLabel,
          value: week.distanceKm,
          valueText: week.distanceKm > 0 ? Math.round(week.distanceKm).toLocaleString('ko-KR') : '',
          tooltipText: `${formatOneDecimal(week.distanceKm)} km · 평균 ${week.avgSpeedKph} km/h`,
        }))}
      />
    </ChartCard>
  );
}
