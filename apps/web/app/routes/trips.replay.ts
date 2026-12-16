import { collectorContext } from '@/libs/collector-client.server';
import { ISO_DATE_PATTERN, kstDateRangeEndingToday } from '@car-can-collector/domain/datetime';

import type { Route } from './+types/trips.replay';

export async function loader({ request, context }: Route.LoaderArgs) {
  const requestedDate = new URL(request.url).searchParams.get('date');
  const date = requestedDate && ISO_DATE_PATTERN.test(requestedDate) ? requestedDate : kstDateRangeEndingToday(1).to;
  const sessions = await context
    .get(collectorContext)
    .trips.replay.query({ date })
    .catch(() => null);

  return { date, sessions };
}
