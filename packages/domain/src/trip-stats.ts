import type { DailyTrips, WeeklyTrips } from '@car-can-collector/trpc';
import { DAY_MS, isIsoDate, kstDateRangeEndingToday } from './datetime';
import type { DailyTrip, WeeklyPoint, WeeklySummary } from './types/dashboard';

const DAYS_PER_WEEK = 7;
const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
const DAILY_TRIP_PAGE_DAYS = 14;
const MAX_HISTORY_DAYS = 365;

export const RECENT_DAYS = DAYS_PER_WEEK;
export const COMPARISON_DAYS = DAYS_PER_WEEK * 2;
export const RECENT_WEEKS = 6;
export const RECENT_WEEK_STAT_LABELS = ['7일 주행거리', '주행한 날', '최고 속도', '주간 평균 주행거리'];

function shortDayLabel(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()} ${WEEKDAY_LABELS[date.getUTCDay()]}`;
}

export function toDailyTripPoints(trips: DailyTrips): DailyTrip[] {
  return trips.map((trip) => ({ ...trip, label: shortDayLabel(trip.date) }));
}

export function formatDrivingMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}시간 ${minutes % 60}분` : `${minutes}분`;
}

export function toWeeklyPoints(weeks: WeeklyTrips): WeeklyPoint[] {
  return weeks.map(({ weekStart, distanceKm, avgSpeedKph }) => {
    const month = Number(weekStart.slice(5, 7));
    const weekOfMonth = Math.ceil(Number(weekStart.slice(8, 10)) / DAYS_PER_WEEK);

    return { weekLabel: `${month}월 ${weekOfMonth}주`, distanceKm, avgSpeedKph };
  });
}

function totalDrivingOf(trips: DailyTrip[]): { distanceKm: number; avgSpeedKph: number } {
  const distanceKm = trips.reduce((sum, trip) => sum + trip.distanceKm, 0);
  const drivingMinutes = trips.reduce((sum, trip) => sum + trip.drivingMinutes, 0);
  const speedMinutes = trips.reduce((sum, trip) => sum + trip.avgSpeedKph * trip.drivingMinutes, 0);

  return { distanceKm, avgSpeedKph: drivingMinutes > 0 ? speedMinutes / drivingMinutes : 0 };
}

function changePctFrom(previous: number, current: number): number | null {
  return previous > 0 ? ((current - previous) / previous) * 100 : null;
}

export function summarizeRecentWeek(trips: DailyTrip[]): WeeklySummary {
  const recentWeek = totalDrivingOf(trips.slice(-DAYS_PER_WEEK));
  const previousWeek = totalDrivingOf(trips.slice(-DAYS_PER_WEEK * 2, -DAYS_PER_WEEK));

  return {
    avgDistanceKm: recentWeek.distanceKm / DAYS_PER_WEEK,
    avgSpeedKph: recentWeek.avgSpeedKph,
    distanceChangePct: changePctFrom(previousWeek.distanceKm, recentWeek.distanceKm),
    speedChangePct: changePctFrom(previousWeek.avgSpeedKph, recentWeek.avgSpeedKph),
  };
}

export function summarizeRecentDays(trips: DailyTrip[]): {
  distanceKm: number;
  drivenDays: number;
  peakSpeedKph: number;
} {
  const recentTrips = trips.slice(-RECENT_DAYS);

  return {
    distanceKm: recentTrips.reduce((sum, trip) => sum + trip.distanceKm, 0),
    drivenDays: recentTrips.filter((trip) => trip.distanceKm > 0).length,
    peakSpeedKph: Math.max(0, ...recentTrips.map((trip) => trip.maxSpeedKph)),
  };
}

export function hasDrivingTime(trip: DailyTrip): boolean {
  return trip.drivingMinutes > 0;
}

export function todayDriveOf(trips: DailyTrip[]): DailyTrip | null {
  const todayTrip = trips.at(-1);
  return todayTrip && hasDrivingTime(todayTrip) ? todayTrip : null;
}

export function weeklyTrendDistanceKm(weeks: WeeklyPoint[]): number {
  return weeks.reduce((sum, point) => sum + point.distanceKm, 0);
}

export function formatOneDecimal(value: number): string {
  return value.toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function uniqueNewestFirst(trips: DailyTrip[]): DailyTrip[] {
  const tripByDate = new Map(trips.map((trip) => [trip.date, trip]));
  return [...tripByDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export function olderDailyTripRange(before: string): { from: string; to: string; hasMore: boolean } | null {
  if (!isIsoDate(before)) return null;
  const oldestAllowedTime = Date.parse(`${kstDateRangeEndingToday(MAX_HISTORY_DAYS).from}T00:00:00Z`);
  const toTime = Date.parse(`${before}T00:00:00Z`) - DAY_MS;
  const fromTime = Math.max(toTime - (DAILY_TRIP_PAGE_DAYS - 1) * DAY_MS, oldestAllowedTime);
  if (toTime < fromTime) return null;

  return {
    from: new Date(fromTime).toISOString().slice(0, 10),
    to: new Date(toTime).toISOString().slice(0, 10),
    hasMore: fromTime > oldestAllowedTime,
  };
}
