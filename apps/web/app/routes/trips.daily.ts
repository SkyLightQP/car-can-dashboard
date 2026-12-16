import { data } from 'react-router';

import { collectorContext } from '@/libs/collector-client.server';
import { ISO_DATE_PATTERN } from '@car-can-collector/domain/datetime';
import { olderDailyTripRange, toDailyTripPoints } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

import type { Route } from './+types/trips.daily';

export async function loader({ request, context }: Route.LoaderArgs) {
  const before = new URL(request.url).searchParams.get('before') ?? '';
  if (!ISO_DATE_PATTERN.test(before) || Number.isNaN(Date.parse(`${before}T00:00:00Z`))) {
    throw data('before 는 YYYY-MM-DD 형식이어야 합니다', { status: 400 });
  }

  const range = olderDailyTripRange(before);
  if (!range) return { trips: [] as DailyTrip[], hasMore: false };

  const trips = await context
    .get(collectorContext)
    .trips.daily.query({ from: range.from, to: range.to })
    .catch(() => null);
  if (!trips) return null;

  return { trips: toDailyTripPoints(trips), hasMore: range.hasMore };
}
