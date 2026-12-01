import { Button, Card, Spinner, Table } from '@heroui/react';
import { useState } from 'react';
import { useFetcher } from 'react-router';

import { ChevronDownIcon, PlayIcon } from '@/components/Icons';
import type { loader } from '@/routes/trips.daily';
import type { DailyTrip } from '@/types/dashboard';

interface DailyTripTableProps {
  trips: DailyTrip[];
  replayDate: string;
  onReplay: (date: string) => void;
}

export function DailyTripTable({ trips, replayDate, onReplay }: DailyTripTableProps) {
  const fetcher = useFetcher<typeof loader>();
  const [olderPages, setOlderPages] = useState<NonNullable<typeof fetcher.data>[]>([]);

  if (fetcher.data && !olderPages.includes(fetcher.data)) {
    setOlderPages([...olderPages, fetcher.data]);
  }

  const newestFirstTrips = uniqueNewestFirst([...trips, ...olderPages.flatMap((page) => page.trips)]);
  const oldestShownDate = newestFirstTrips.at(-1)?.date;
  const hasMore = olderPages.at(-1)?.hasMore ?? true;
  const isLoadingMore = fetcher.state !== 'idle';
  const loadFailed = !isLoadingMore && fetcher.data === null;

  return (
    <Card className="gap-3 p-3">
      <Table variant="secondary">
        <Table.ScrollContainer>
          <Table.Content aria-label="일별 주행 기록" className="min-w-[680px]">
            <Table.Header>
              <Table.Column isRowHeader>날짜</Table.Column>
              <Table.Column>주행거리 (km)</Table.Column>
              <Table.Column>평균 속도 (km/h)</Table.Column>
              <Table.Column>최고 속도 (km/h)</Table.Column>
              <Table.Column>주행 시간</Table.Column>
              <Table.Column>재생</Table.Column>
            </Table.Header>
            <Table.Body>
              {newestFirstTrips.map((trip) => (
                <Table.Row key={trip.date}>
                  <Table.Cell>{trip.date}</Table.Cell>
                  <Table.Cell className="tabular-nums">{trip.distanceKm.toFixed(1)}</Table.Cell>
                  <Table.Cell className="tabular-nums">{trip.avgSpeedKph}</Table.Cell>
                  <Table.Cell className="tabular-nums">{trip.maxSpeedKph}</Table.Cell>
                  <Table.Cell>{trip.drivingMinutes > 0 ? `${trip.drivingMinutes}분` : '주행 없음'}</Table.Cell>
                  <Table.Cell>
                    {trip.drivingMinutes > 0 ? (
                      <Button
                        aria-label={`${trip.date} 주행 재생`}
                        aria-pressed={trip.date === replayDate}
                        isIconOnly
                        onPress={() => onReplay(trip.date)}
                        size="sm"
                        variant={trip.date === replayDate ? 'primary' : 'tertiary'}
                      >
                        <PlayIcon className="size-3.5" />
                      </Button>
                    ) : null}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
      {!hasMore ? (
        <p className="border-t border-[var(--separator)] pt-3 pb-1 text-center text-xs text-[var(--muted)]">
          최근 1년 기록을 모두 불러왔습니다
        </p>
      ) : null}
      {hasMore && oldestShownDate ? (
        <div className="flex flex-col gap-2 border-t border-[var(--separator)] pt-3">
          {loadFailed ? (
            <p className="text-center text-xs text-[var(--danger)]">기록을 불러오지 못했습니다. 다시 시도해 주세요.</p>
          ) : null}
          <Button
            className="w-full gap-1.5 text-[var(--muted)] hover:text-[var(--foreground)]"
            isPending={isLoadingMore}
            onPress={() => void fetcher.load(`/trips/daily?before=${oldestShownDate}`)}
            variant="ghost"
          >
            {isLoadingMore ? <Spinner color="current" size="sm" /> : <ChevronDownIcon className="size-4" />}
            이전 2주 더보기
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

function uniqueNewestFirst(trips: DailyTrip[]): DailyTrip[] {
  const tripByDate = new Map(trips.map((trip) => [trip.date, trip]));
  return [...tripByDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}
