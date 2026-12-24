import { formatKstHourMinute, formatKstTime } from '@car-can-collector/domain/datetime';
import { type ReplayFrame, replayTotalMs } from '@car-can-collector/domain/drive-replay';
import { formatDrivingMinutes } from '@car-can-collector/domain/trip-stats';
import type { DriveReplay as DriveReplaySessions, DriveReplayPoint } from '@car-can-collector/trpc';
import type { QueryStatus } from '@tanstack/react-query';
import { Skeleton } from 'heroui-native';
import { Text, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { ReplayGauges } from '@/screens/trips/ReplayGauges';
import { ReplayTimeline } from '@/screens/trips/ReplayTimeline';
import { ReplayZoomTimeline } from '@/screens/trips/ReplayZoomTimeline';

const MINUTE_MS = 60_000;

interface ReplayBodyProps {
  status: QueryStatus;
  sessions: DriveReplaySessions;
  point: DriveReplayPoint | null;
  positionMs: number;
  playheadMs: SharedValue<number>;
  playbackHeld: SharedValue<boolean>;
  liveFrame: SharedValue<ReplayFrame | null>;
  isToday: boolean;
  onSeek: (positionMs: number) => void;
  onScrub: (positionMs: number) => void;
}

export function ReplayBody({
  status,
  sessions,
  point,
  positionMs,
  playheadMs,
  playbackHeld,
  liveFrame,
  isToday,
  onSeek,
  onScrub,
}: ReplayBodyProps) {
  if (status === 'pending') {
    return (
      <View className="p-4">
        <Skeleton className="h-[260px] w-full rounded-xl" />
      </View>
    );
  }
  if (status === 'error') {
    return (
      <Text className="p-6 text-sm font-normal text-[var(--muted)]">
        재생 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </Text>
    );
  }
  if (!point) {
    return (
      <Text className="p-6 text-sm font-normal text-[var(--muted)]">
        {isToday ? '오늘 주행 기록 없음' : '주행 기록 없음'}
      </Text>
    );
  }

  return (
    <>
      <ReplayGauges clock={formatKstTime(point.t)} liveFrame={liveFrame} point={point} />
      <View className="flex-col gap-1.5 px-4 pb-4">
        <ReplayTimeline onSeek={onSeek} playheadMs={playheadMs} positionMs={positionMs} sessions={sessions} />
        <View className="flex-row justify-between gap-2">
          <Text className="text-[11px] leading-normal font-normal text-[var(--muted)] tabular-nums">
            {formatKstHourMinute(sessions[0].startedAt)}
          </Text>
          <Text className="text-[11px] leading-normal font-normal text-[var(--muted)] tabular-nums">
            {`${sessions.length}개 주행 · ${formatDrivingMinutes(Math.round(replayTotalMs(sessions) / MINUTE_MS))}`}
          </Text>
          <Text className="text-[11px] leading-normal font-normal text-[var(--muted)] tabular-nums">
            {formatKstHourMinute(sessions[sessions.length - 1].endedAt)}
          </Text>
        </View>
        <ReplayZoomTimeline
          onScrub={onScrub}
          playbackHeld={playbackHeld}
          playheadMs={playheadMs}
          positionMs={positionMs}
          sessions={sessions}
        />
      </View>
    </>
  );
}
