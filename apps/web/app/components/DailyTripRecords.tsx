import { Button, Card, Skeleton, Spinner } from '@heroui/react';
import { useState } from 'react';
import { useFetcher } from 'react-router';

import { ChevronDownIcon, PlayIcon } from '@/components/Icons';
import { formatDrivingMinutes } from '@car-can-collector/domain/trip-stats';
import { cn } from '@/libs/utils';
import type { loader } from '@/routes/trips.daily';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

interface DailyTripRecordsProps {
  trips: DailyTrip[];
  replayDate: string;
  onReplay: (date: string) => void;
}

interface ReplayButtonProps {
  trip: DailyTrip;
  isSelected: boolean;
  className: string;
  onReplay: (date: string) => void;
}

function ReplayButton({ trip, isSelected, className, onReplay }: ReplayButtonProps) {
  return (
    <Button
      aria-label={`${trip.date} 주행 재생`}
      aria-pressed={isSelected}
      className={cn('shrink-0 rounded-full', className)}
      isIconOnly
      onPress={() => onReplay(trip.date)}
      variant={isSelected ? 'primary' : 'tertiary'}
    >
      <PlayIcon className="size-3.5" fill="currentColor" />
    </Button>
  );
}

function uniqueNewestFirst(trips: DailyTrip[]): DailyTrip[] {
  const tripByDate = new Map(trips.map((trip) => [trip.date, trip]));
  return [...tripByDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}

const headingClass = 'px-4 pt-4 pb-1 text-[15px] font-semibold md:px-5 md:pt-5 md:pb-2';
const headerCellClass = 'px-5 py-2.5 font-medium';
const SKELETON_ROWS = 7;
const bodyCellClass = 'px-5 py-2.5 tabular-nums';

export function DailyTripRecords({ trips, replayDate, onReplay }: DailyTripRecordsProps) {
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
    <Card className="gap-0 p-0">
      <h2 className={headingClass}>일별 기록</h2>

      <table aria-label="일별 주행 기록" className="w-full border-collapse text-[13px] max-md:hidden">
        <thead>
          <tr className="text-left text-[var(--muted)]">
            <th className={headerCellClass} scope="col">
              날짜
            </th>
            <th className={cn(headerCellClass, 'text-right')} scope="col">
              주행거리
            </th>
            <th className={cn(headerCellClass, 'text-right')} scope="col">
              평균 속도
            </th>
            <th className={cn(headerCellClass, 'text-right')} scope="col">
              최고 속도
            </th>
            <th className={cn(headerCellClass, 'text-right')} scope="col">
              연비
            </th>
            <th className={headerCellClass} scope="col">
              주행 시간
            </th>
            <th className={cn(headerCellClass, 'text-right')} scope="col">
              재생
            </th>
          </tr>
        </thead>
        <tbody>
          {newestFirstTrips.map((trip) => {
            const hasDrive = trip.drivingMinutes > 0;
            return (
              <tr
                className={cn('border-t border-[var(--separator)]', !hasDrive && 'text-[var(--muted)]')}
                key={trip.date}
              >
                <th className={cn(bodyCellClass, 'text-left font-medium')} scope="row">
                  {trip.label}
                </th>
                <td className={cn(bodyCellClass, 'text-right')}>
                  {hasDrive ? `${trip.distanceKm.toFixed(1)} km` : '-'}
                </td>
                <td className={cn(bodyCellClass, 'text-right')}>{hasDrive ? `${trip.avgSpeedKph} km/h` : '-'}</td>
                <td className={cn(bodyCellClass, 'text-right')}>{hasDrive ? `${trip.maxSpeedKph} km/h` : '-'}</td>
                <td className={cn(bodyCellClass, 'text-right')}>
                  {hasDrive && trip.fuelEconomyKmPerL !== undefined ? `${trip.fuelEconomyKmPerL.toFixed(1)} km/L` : '-'}
                </td>
                <td className={bodyCellClass}>{hasDrive ? formatDrivingMinutes(trip.drivingMinutes) : '주행 없음'}</td>
                <td className="px-5 py-1.5 text-right">
                  {hasDrive ? (
                    <ReplayButton
                      className="size-9"
                      isSelected={trip.date === replayDate}
                      onReplay={onReplay}
                      trip={trip}
                    />
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ul aria-label="일별 주행 기록" className="md:hidden">
        {newestFirstTrips.map((trip) => {
          const hasDrive = trip.drivingMinutes > 0;
          return (
            <li
              className={cn(
                'flex min-h-[60px] items-center gap-3 border-t border-[var(--separator)] py-2 pr-3 pl-4',
                !hasDrive && 'text-[var(--muted)]'
              )}
              key={trip.date}
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{trip.label}</span>
                <span className="truncate text-xs text-[var(--muted)] tabular-nums">
                  {hasDrive
                    ? `${formatDrivingMinutes(trip.drivingMinutes)} · 평균 ${trip.avgSpeedKph} · 최고 ${trip.maxSpeedKph} km/h`
                    : '주행 없음'}
                </span>
              </div>
              {hasDrive ? (
                <>
                  <div className="flex shrink-0 flex-col items-end">
                    <span className="text-[15px] font-semibold tabular-nums">{`${trip.distanceKm.toFixed(1)} km`}</span>
                    {trip.fuelEconomyKmPerL === undefined ? null : (
                      <span className="text-xs text-[var(--muted)] tabular-nums">{`${trip.fuelEconomyKmPerL.toFixed(1)} km/L`}</span>
                    )}
                  </div>
                  <ReplayButton
                    className="size-11"
                    isSelected={trip.date === replayDate}
                    onReplay={onReplay}
                    trip={trip}
                  />
                </>
              ) : null}
            </li>
          );
        })}
      </ul>

      {hasMore && oldestShownDate ? (
        <div className="flex flex-col border-t border-[var(--separator)]">
          {loadFailed ? (
            <p className="px-4 pt-3 text-center text-xs text-[var(--danger)]">
              기록을 불러오지 못했습니다. 다시 시도해 주세요.
            </p>
          ) : null}
          <Button
            className="h-12 w-full gap-1.5 rounded-none rounded-b-2xl text-[13px] font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
            isPending={isLoadingMore}
            onPress={() => void fetcher.load(`/trips/daily?before=${oldestShownDate}`)}
            variant="ghost"
          >
            {isLoadingMore ? <Spinner color="current" size="sm" /> : <ChevronDownIcon className="size-4" />}
            더보기
          </Button>
        </div>
      ) : null}
      {!hasMore ? (
        <p className="border-t border-[var(--separator)] py-3 text-center text-xs text-[var(--muted)]">
          최근 1년 기록을 모두 불러왔습니다
        </p>
      ) : null}
    </Card>
  );
}

export function DailyTripRecordsSkeleton() {
  return (
    <Card className="gap-0 p-0">
      <h2 className={headingClass}>일별 기록</h2>
      <ul aria-busy aria-label="일별 주행 기록 불러오는 중">
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <li
            className="flex min-h-[52px] items-center gap-4 border-t border-[var(--separator)] px-4 md:px-5"
            key={row}
          >
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-4 flex-1 rounded-md" />
            <Skeleton className="size-9 shrink-0 rounded-full" />
          </li>
        ))}
      </ul>
    </Card>
  );
}
