import { formatKstHourMinute, formatKstTime, formatMonthDay } from '@car-can-collector/domain/datetime';
import {
  type ReplayFrame,
  type ReplaySpeed,
  replayTotalMs,
  sampleReplay,
} from '@car-can-collector/domain/drive-replay';
import { formatDrivingMinutes } from '@car-can-collector/domain/trip-stats';
import type { DriveReplay as DriveReplaySessions, DriveReplayPoint } from '@car-can-collector/trpc';
import { type QueryStatus, useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { Button, Skeleton } from 'heroui-native';
import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  type FrameInfo,
  type SharedValue,
  useAnimatedReaction,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { useTRPC } from '@/api/collector-query';
import { gaugeReadingsOf, ReplayGauges } from '@/screens/trips/ReplayGauges';
import { ReplayHeader } from '@/screens/trips/ReplayHeader';
import { ReplayTimeline } from '@/screens/trips/ReplayTimeline';

const MAX_FRAME_MS = 100;
const MINUTE_MS = 60_000;

function readoutKeyOf(frame: ReplayFrame, isEnded: boolean): string {
  'worklet';
  const readings = gaugeReadingsOf(frame.point);
  return [frame.sessionIndex, Math.floor(frame.point.t / 1000), ...Object.values(readings), isEnded].join('|');
}

interface DriveReplayProps {
  date: string;
  isToday: boolean;
  onShowToday: () => void;
}

export function DriveReplay({ date, isToday, onShowToday }: DriveReplayProps) {
  const trpc = useTRPC();
  const isFocused = useIsFocused();
  const replay = useQuery(
    trpc.trips.replay.queryOptions({ date }, { trpc: { context: { skipBatch: true } }, enabled: isFocused })
  );
  const [speed, setSpeed] = useState<ReplaySpeed>(1);
  const [playing, setPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const playheadMs = useSharedValue(0);

  const sessions = replay.data ?? [];
  const totalMs = replayTotalMs(sessions);
  const isPlaying = playing && positionMs < totalMs;
  const frame = sessions.length > 0 ? sampleReplay(sessions, positionMs) : null;

  const advancePlayhead = useCallback(
    ({ timeSincePreviousFrame }: FrameInfo) => {
      'worklet';
      const elapsedMs = Math.min(Math.max(timeSincePreviousFrame ?? 0, 0), MAX_FRAME_MS);
      playheadMs.set(Math.min(playheadMs.get() + elapsedMs * speed, totalMs));
    },
    [playheadMs, speed, totalMs]
  );
  const playback = useFrameCallback(advancePlayhead, false);
  const liveFrame = useDerivedValue(() => (sessions.length > 0 ? sampleReplay(sessions, playheadMs.get()) : null));

  useEffect(() => {
    playback.setActive(isPlaying);
    if (isPlaying) return;
    scheduleOnUI(() => {
      scheduleOnRN(setPositionMs, playheadMs.get());
    });
  }, [playback, isPlaying, playheadMs]);

  useAnimatedReaction(
    () => {
      const sampled = liveFrame.get();
      return sampled ? readoutKeyOf(sampled, playheadMs.get() >= totalMs) : '';
    },
    (readoutKey, previousReadoutKey) => {
      if (previousReadoutKey === null || readoutKey === previousReadoutKey) return;
      scheduleOnRN(setPositionMs, playheadMs.get());
    }
  );

  const togglePlay = () => {
    if (positionMs >= totalMs) {
      playheadMs.set(0);
      setPositionMs(0);
      setPlaying(true);
      return;
    }
    setPlaying(!isPlaying);
  };

  const seek = (nextMs: number) => {
    if (positionMs >= totalMs) setPlaying(false);
    playheadMs.set(nextMs);
    setPositionMs(nextMs);
  };

  return (
    <View accessibilityLabel="주행 재생" className="overflow-hidden rounded-2xl bg-[var(--surface)]">
      <ReplayHeader
        action={
          isToday ? null : (
            <Button className="h-9 px-3" onPress={onShowToday} size="sm" variant="tertiary">
              오늘 주행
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
        liveFrame={liveFrame}
        onSeek={seek}
        playheadMs={playheadMs}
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
  playheadMs: SharedValue<number>;
  liveFrame: SharedValue<ReplayFrame | null>;
  isToday: boolean;
  onSeek: (positionMs: number) => void;
}

function ReplayBody({ status, sessions, point, positionMs, playheadMs, liveFrame, isToday, onSeek }: ReplayBodyProps) {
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
      </View>
    </>
  );
}
