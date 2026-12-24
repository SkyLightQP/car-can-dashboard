import { formatMonthDay } from '@car-can-collector/domain/datetime';
import {
  type ReplayFrame,
  type ReplaySpeed,
  replayTotalMs,
  sampleReplay,
} from '@car-can-collector/domain/drive-replay';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { Button } from 'heroui-native';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  type FrameInfo,
  useAnimatedReaction,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { useTRPC } from '@/api/collector-query';
import { ReplayBody } from '@/screens/trips/ReplayBody';
import { gaugeReadingsOf } from '@/screens/trips/ReplayGauges';
import { ReplayHeader } from '@/screens/trips/ReplayHeader';

const MAX_FRAME_MS = 100;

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
  const playbackHeld = useSharedValue(false);

  const sessions = replay.data ?? [];
  const totalMs = replayTotalMs(sessions);
  const isPlaying = playing && positionMs < totalMs;
  const frame = sessions.length > 0 ? sampleReplay(sessions, positionMs) : null;

  const advancePlayhead = useCallback(
    ({ timeSincePreviousFrame }: FrameInfo) => {
      'worklet';
      if (playbackHeld.get()) return;
      const elapsedMs = Math.min(Math.max(timeSincePreviousFrame ?? 0, 0), MAX_FRAME_MS);
      playheadMs.set(Math.min(playheadMs.get() + elapsedMs * speed, totalMs));
    },
    [playheadMs, playbackHeld, speed, totalMs]
  );
  const playback = useFrameCallback(advancePlayhead, false);
  const liveFrame = useDerivedValue(() => (sessions.length > 0 ? sampleReplay(sessions, playheadMs.get()) : null));

  useEffect(() => {
    if (isPlaying) playbackHeld.set(false);
    playback.setActive(isPlaying);
    if (isPlaying) return;
    scheduleOnUI(() => {
      scheduleOnRN(setPositionMs, playheadMs.get());
    });
  }, [playback, isPlaying, playheadMs, playbackHeld]);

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

  const scrub = useCallback((nextMs: number) => {
    setPlaying(false);
    setPositionMs(nextMs);
  }, []);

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
        onScrub={scrub}
        onSeek={seek}
        playbackHeld={playbackHeld}
        playheadMs={playheadMs}
        point={frame?.point ?? null}
        positionMs={positionMs}
        sessions={sessions}
        status={replay.status}
      />
    </View>
  );
}
