import { StatCard } from '@/components/StatCard';
import { STAT_LABELS } from '@/components/trip-stat-labels';
import {
  formatOneDecimal,
  RECENT_DAYS,
  summarizeRecentDays,
  summarizeRecentWeek,
} from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

export function RecentWeekStats({ dailyTrips }: { dailyTrips: DailyTrip[] }) {
  const { distanceKm: totalDistanceKm, drivenDays, peakSpeedKph } = summarizeRecentDays(dailyTrips);
  const weeklySummary = summarizeRecentWeek(dailyTrips);

  return (
    <>
      <StatCard label={STAT_LABELS[0]} unit="km" value={formatOneDecimal(totalDistanceKm)} />
      <StatCard label={STAT_LABELS[1]} unit={`/ ${RECENT_DAYS}일`} value={String(drivenDays)} />
      <StatCard label={STAT_LABELS[2]} unit="km/h" value={String(peakSpeedKph)} />
      <StatCard
        changePct={weeklySummary.distanceChangePct}
        label={STAT_LABELS[3]}
        unit="km"
        value={formatOneDecimal(weeklySummary.avgDistanceKm)}
      />
    </>
  );
}
