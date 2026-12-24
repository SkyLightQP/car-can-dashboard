import { Button, Skeleton } from '@heroui/react';
import { useEffect, useState } from 'react';
import { useFetcher } from 'react-router';

import { ReplayGauges } from '@/components/ReplayGauges';
import { ReplayHeader } from '@/components/ReplayHeader';
import { ReplayTimeline } from '@/components/ReplayTimeline';
import { ReplayZoomTimeline } from '@/components/ReplayZoomTimeline';
import { formatKstHourMinute, formatKstTime, formatMonthDay } from '@car-can-collector/domain/datetime';
import { type ReplaySpeed, replayTotalMs, sampleReplay } from '@car-can-collector/domain/drive-replay';
import { formatDrivingMinutes } from '@car-can-collector/domain/trip-stats';
import type { loader } from '@/routes/trips.replay';

const MAX_FRAME_MS = 100;
const MINUTE_MS = 60_000;

interface DriveReplayProps {
  date: string;
  isToday: boolean;
  onShowToday: () => void;
}

export function DriveReplay({ date, isToday, onShowToday }: DriveReplayProps) {
  const { data, load } = useFetcher<typeof loader>();
  const [speed, setSpeed] = useState<ReplaySpeed>(1);
  const [playing, setPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);

  const loaded = data?.date === date ? data : undefined;
  const sessions = loaded?.sessions ?? [];
  const totalMs = replayTotalMs(sessions);
  const isPlaying = playing && positionMs < totalMs;
  const frame = sessions.length > 0 ? sampleReplay(sessions, positionMs) : null;

  useEffect(() => {
    load(`/trips/replay?date=${date}`);
  }, [load, date]);

  useEffect(() => {
    if (!isPlaying) return;

    let frameId = 0;
    let previous = performance.now();
    const tick = (now: number) => {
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

  const scrub = (nextMs: number) => {
    setPlaying(false);
    setPositionMs(nextMs);
  };

  return (
    <section aria-label="주행 재생" className="overflow-hidden rounded-2xl bg-[var(--surface)]">
      <ReplayHeader
        action={
          isToday ? null : (
            <Button onPress={onShowToday} size="sm" variant="tertiary">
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
      {!loaded ? (
        <div className="p-4 sm:p-6">
          <Skeleton className="h-[260px] w-full rounded-xl" />
        </div>
      ) : loaded.sessions === null ? (
        <p className="p-6 text-sm text-[var(--muted)]">
          재생 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      ) : !frame ? (
        <p className="p-6 text-sm text-[var(--muted)]">{isToday ? '오늘 주행 기록 없음' : '주행 기록 없음'}</p>
      ) : (
        <>
          <ReplayGauges clock={formatKstTime(frame.point.t)} point={frame.point} />
          <div className="flex flex-col gap-1.5 px-4 pb-4 sm:gap-2 sm:px-6 sm:pb-5">
            <ReplayTimeline onSeek={seek} positionMs={positionMs} sessions={sessions} />
            <div className="flex justify-between gap-2 text-[11px] text-[var(--muted)] tabular-nums">
              <span>{formatKstHourMinute(sessions[0].startedAt)}</span>
              <span>{`${sessions.length}개 주행 · ${formatDrivingMinutes(Math.round(totalMs / MINUTE_MS))}`}</span>
              <span>{formatKstHourMinute(sessions[sessions.length - 1].endedAt)}</span>
            </div>
            <ReplayZoomTimeline onScrub={scrub} onSeek={seek} positionMs={positionMs} sessions={sessions} />
          </div>
        </>
      )}
    </section>
  );
}
