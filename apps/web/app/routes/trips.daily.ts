import { data } from 'react-router';

import { collectorContext } from '@/libs/collector-client.server';
import { ISO_DATE_PATTERN, kstDateRangeEndingToday } from '@car-can-collector/domain/datetime';
import { toDailyTripPoints } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

import type { Route } from './+types/trips.daily';

const PAGE_DAYS = 14;
const MAX_HISTORY_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function loader({ request, context }: Route.LoaderArgs) {
  const before = new URL(request.url).searchParams.get('before') ?? '';
  const beforeTime = Date.parse(`${before}T00:00:00Z`);
  if (!ISO_DATE_PATTERN.test(before) || Number.isNaN(beforeTime)) {
    throw data('before 는 YYYY-MM-DD 형식이어야 합니다', { status: 400 });
  }

  const oldestAllowedTime = Date.parse(`${kstDateRangeEndingToday(MAX_HISTORY_DAYS).from}T00:00:00Z`);
  const toTime = beforeTime - DAY_MS;
  const fromTime = Math.max(toTime - (PAGE_DAYS - 1) * DAY_MS, oldestAllowedTime);
  if (toTime < fromTime) return { trips: [] as DailyTrip[], hasMore: false };

  const trips = await context
    .get(collectorContext)
    .trips.daily.query({
      from: new Date(fromTime).toISOString().slice(0, 10),
      to: new Date(toTime).toISOString().slice(0, 10),
    })
    .catch(() => null);
  if (!trips) return null;

  return { trips: toDailyTripPoints(trips), hasMore: fromTime > oldestAllowedTime };
}
