import { olderDailyTripRange, toDailyTripPoints } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';
import type { AppRouter } from '@car-can-collector/trpc';
import type { TRPCClient } from '@trpc/client';

export interface DailyTripPage {
  trips: DailyTrip[];
  hasMore: boolean;
}

export async function fetchOlderDailyTrips(collector: TRPCClient<AppRouter>, before: string): Promise<DailyTripPage> {
  const range = olderDailyTripRange(before);
  if (!range) return { trips: [], hasMore: false };

  const trips = await collector.trips.daily.query({ from: range.from, to: range.to });
  return { trips: toDailyTripPoints(trips), hasMore: range.hasMore };
}
