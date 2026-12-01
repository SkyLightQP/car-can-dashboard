import { Card, Chip, EmptyState, Skeleton } from '@heroui/react';
import { type ReactNode, useEffect, useState } from 'react';
import { useFetcher } from 'react-router';

import { ReplayGauges } from '@/components/ReplayGauges';
import { ReplayHeader } from '@/components/ReplayHeader';
import { ReplayTimeline } from '@/components/ReplayTimeline';
import { Section } from '@/components/Section';
import { formatKstTime } from '@/libs/datetime';
import { type ReplaySpeed, replayTotalMs, sampleReplay } from '@/libs/drive-replay';
import type { loader } from '@/routes/trips.replay';

const MAX_FRAME_MS = 100;

interface DriveReplayProps {
  date: string;
  isToday: boolean;
  action?: ReactNode;
}

export function DriveReplay({ date, isToday, action }: DriveReplayProps) {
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

  return (
    <Section
      action={
        isToday ? (
          action
        ) : (
          <div className="flex items-center gap-2">
            <Chip size="sm" variant="soft">
              <Chip.Label className="tabular-nums">{date}</Chip.Label>
            </Chip>
            {action}
          </div>
        )
      }
      title="주행 재생"
    >
      {!loaded ? (
        <Skeleton className="h-[340px] w-full rounded-3xl" />
      ) : loaded.sessions === null ? (
        <Card className="p-6 text-sm text-[var(--muted)]">
          재생 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </Card>
      ) : !frame ? (
        <Card className="p-3">
          <EmptyState className="py-4 text-sm text-[var(--muted)]">
            {isToday ? '오늘 주행 기록 없음' : `${date} 주행 기록 없음`}
          </EmptyState>
        </Card>
      ) : (
        <Card className="gap-6 p-5">
          <ReplayHeader
            isPlaying={isPlaying}
            label={`주행 ${frame.sessionIndex + 1}/${sessions.length} · ${formatKstTime(frame.point.t)}`}
            onSpeedChange={setSpeed}
            onTogglePlay={togglePlay}
            speed={speed}
          />
          <ReplayGauges point={frame.point} />
          <ReplayTimeline onSeek={seek} positionMs={positionMs} sessions={sessions} />
        </Card>
      )}
    </Section>
  );
}
