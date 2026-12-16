import { formatKstHourMinute, formatKstTime, formatMonthDay } from '@car-can-collector/domain/datetime';
import { type ReplaySpeed, replayTotalMs, sampleReplay } from '@car-can-collector/domain/drive-replay';
import { formatDrivingMinutes } from '@car-can-collector/domain/trip-stats';
import type { DriveReplay as DriveReplaySessions, DriveReplayPoint } from '@car-can-collector/trpc';
import { type QueryStatus, useQuery } from '@tanstack/react-query';
import { Button, Skeleton } from 'heroui-native';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { ReplayGauges } from '@/screens/trips/ReplayGauges';
import { ReplayHeader } from '@/screens/trips/ReplayHeader';
import { ReplayTimeline } from '@/screens/trips/ReplayTimeline';

const MAX_FRAME_MS = 100;
const MINUTE_MS = 60_000;

interface DriveReplayProps {
  date: string;
  isToday: boolean;
  onShowToday: () => void;
}

export function DriveReplay({ date, isToday, onShowToday }: DriveReplayProps) {
  const trpc = useTRPC();
  const replay = useQuery(trpc.trips.replay.queryOptions({ date }, { trpc: { context: { skipBatch: true } } }));
  const [speed, setSpeed] = useState<ReplaySpeed>(1);
  const [playing, setPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);

  const sessions = replay.data ?? [];
  const totalMs = replayTotalMs(sessions);
  const isPlaying = playing && positionMs < totalMs;
  const frame = sessions.length > 0 ? sampleReplay(sessions, positionMs) : null;

  useEffect(() => {
    if (!isPlaying) return;

    let frameId = 0;
    let previous = performance.now();
    const tick = () => {
      const now = performance.now();
      const elapsedMs = Math.min(Math.max(now - previous, 0), MAX_FRAME_MS);
      previous = now;
      setPositionMs((current) => Math.min(current + elapsedMs * speed, totalMs));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, speed, totalMs]);

  const togglePlay = () => {
    if (positionMs >= totalMs) {
      setPositionMs(0);
      setPlaying(true);
      return;
    }
    setPlaying(!isPlaying);
  };

  const seek = (nextMs: number) => {
    if (positionMs >= totalMs) setPlaying(false);
    setPositionMs(nextMs);
  };

  return (
    <View accessibilityLabel="주행 재생" className="overflow-hidden rounded-2xl bg-[var(--surface)]">
      <ReplayHeader
        action={
          isToday ? null : (
            <Button className="h-9 px-3" onPress={onShowToday} size="sm" variant="tertiary">
              <Button.Label className="text-foreground">오늘 주행</Button.Label>
            </Button>
          )
        }
        canPlay={frame !== null}
        isPlaying={isPlaying}
        onSpeedChange={setSpeed}
        onTogglePlay={togglePlay}
        speed={speed}
        subtitle={
          frame ? `${formatMonthDay(date)} · 주행 ${frame.sessionIndex + 1}/${sessions.length}` : formatMonthDay(date)
        }
      />
      <ReplayBody
        isToday={isToday}
        onSeek={seek}
        point={frame?.point ?? null}
        positionMs={positionMs}
        sessions={sessions}
        status={replay.status}
      />
    </View>
  );
}

interface ReplayBodyProps {
  status: QueryStatus;
  sessions: DriveReplaySessions;
  point: DriveReplayPoint | null;
  positionMs: number;
  isToday: boolean;
  onSeek: (positionMs: number) => void;
}

function ReplayBody({ status, sessions, point, positionMs, isToday, onSeek }: ReplayBodyProps) {
  if (status === 'pending') {
    return (
      <View className="p-4">
        <Skeleton className="h-[260px] w-full rounded-xl bg-surface-tertiary opacity-70" />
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
      <ReplayGauges clock={formatKstTime(point.t)} point={point} />
      <View className="flex-col gap-1.5 px-4 pb-4">
        <ReplayTimeline onSeek={onSeek} positionMs={positionMs} sessions={sessions} />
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
      </View>
    </>
  );
}
