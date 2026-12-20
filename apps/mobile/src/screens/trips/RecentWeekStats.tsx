import {
  formatOneDecimal,
  RECENT_DAYS,
  summarizeRecentDays,
  summarizeRecentWeek,
  RECENT_WEEK_STAT_LABELS,
} from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

import { StatCard } from '@/components/StatCard';
import { STAT_GRID_CELL_CLASS } from '@/screens/trips/recent-week-stat-cells';

export function RecentWeekStats({ dailyTrips }: { dailyTrips: DailyTrip[] }) {
  const { distanceKm: totalDistanceKm, drivenDays, peakSpeedKph } = summarizeRecentDays(dailyTrips);
  const weeklySummary = summarizeRecentWeek(dailyTrips);

  return (
    <>
      <StatCard
        className={STAT_GRID_CELL_CLASS}
        label={RECENT_WEEK_STAT_LABELS[0]}
        unit="km"
        value={formatOneDecimal(totalDistanceKm)}
      />
      <StatCard
        className={STAT_GRID_CELL_CLASS}
        label={RECENT_WEEK_STAT_LABELS[1]}
        unit={`/ ${RECENT_DAYS}일`}
        value={String(drivenDays)}
      />
      <StatCard
        className={STAT_GRID_CELL_CLASS}
        label={RECENT_WEEK_STAT_LABELS[2]}
        unit="km/h"
        value={String(peakSpeedKph)}
      />
      <StatCard
        changePct={weeklySummary.distanceChangePct}
        className={STAT_GRID_CELL_CLASS}
        label={RECENT_WEEK_STAT_LABELS[3]}
        unit="km"
        value={formatOneDecimal(weeklySummary.avgDistanceKm)}
      />
    </>
  );
}
