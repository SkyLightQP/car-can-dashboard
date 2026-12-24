import { type KeyboardEvent, type PointerEvent, useMemo, useRef } from 'react';

import { formatKstTime } from '@car-can-collector/domain/datetime';
import {
  replaySpeedCeilingKph,
  replayTotalMs,
  sampleReplay,
  speedGridKph,
  toZoomStrip,
  ZOOM_SPAN_MS,
  zoomAnchorMs,
} from '@car-can-collector/domain/drive-replay';
import { ZoomStrip } from '@/components/ZoomStrip';
import type { DriveReplay } from '@car-can-collector/trpc';

const KEY_STEP_MS = 1000;

interface ReplayZoomTimelineProps {
  sessions: DriveReplay;
  positionMs: number;
  onScrub: (positionMs: number) => void;
}

interface DragStart {
  clientX: number;
  positionMs: number | null;
}

export function ReplayZoomTimeline({ sessions, positionMs, onScrub }: ReplayZoomTimelineProps) {
  const dragStart = useRef<DragStart | null>(null);
  const totalMs = replayTotalMs(sessions);
  const { point } = sampleReplay(sessions, positionMs);
  const readout = `${formatKstTime(point.t)} · ${Math.round(point.speedKph)} km/h`;

  const anchorMs = zoomAnchorMs(positionMs);
  const ceilingKph = useMemo(() => replaySpeedCeilingKph(sessions), [sessions]);
  const strip = useMemo(() => toZoomStrip(sessions, ceilingKph, anchorMs), [sessions, ceilingKph, anchorMs]);

  const clampPosition = (nextMs: number) => Math.min(Math.max(nextMs, 0), totalMs);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onScrub(clampPosition(positionMs - KEY_STEP_MS));
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onScrub(clampPosition(positionMs + KEY_STEP_MS));
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { clientX: event.clientX, positionMs: null };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    if (!event.isPrimary || !start) return;
    if (start.positionMs === null && event.clientX === start.clientX) return;

    start.positionMs ??= positionMs;
    const draggedRatio = (event.clientX - start.clientX) / event.currentTarget.clientWidth;
    onScrub(clampPosition(start.positionMs - draggedRatio * ZOOM_SPAN_MS));
  };

  return (
    <div className="flex flex-col gap-2 pt-2">
      <span className="text-[13px] font-semibold tabular-nums">{readout}</span>
      <div
        aria-label="확대 재생 위치"
        aria-valuemax={totalMs}
        aria-valuemin={0}
        aria-valuenow={Math.round(positionMs)}
        aria-valuetext={readout}
        className="relative h-[120px] cursor-grab touch-pan-y rounded-md outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:cursor-grabbing"
        onKeyDown={handleKeyDown}
        onLostPointerCapture={() => {
          dragStart.current = null;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        role="slider"
        tabIndex={0}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-md">
          <ZoomStrip positionMs={positionMs} strip={strip} />
          <div className="absolute inset-x-0 top-0 bottom-5">
            {speedGridKph(ceilingKph).map((kph) => (
              <div
                className="absolute inset-x-0 border-t border-[var(--separator)]"
                key={kph}
                style={{ top: `${(1 - kph / ceilingKph) * 100}%` }}
              >
                <span className="absolute top-0.5 left-0 rounded-sm bg-[var(--surface)] px-1 text-[11px] leading-4 text-[var(--muted)] tabular-nums">
                  {kph}
                </span>
              </div>
            ))}
            <div className="absolute inset-x-0 bottom-0 h-px bg-[var(--separator)]" />
            <div className="absolute inset-y-0 left-1/2 -ml-px w-0.5 bg-[var(--foreground)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
