import { useMemo } from 'react';

import {
  SPEED_PATH_HEIGHT,
  SPEED_PATH_WIDTH,
  ZOOM_SPAN_MS,
  type ZoomStrip as ZoomStripData,
} from '@car-can-collector/domain/drive-replay';

interface ZoomStripProps {
  strip: ZoomStripData;
  positionMs: number;
}

export function ZoomStrip({ strip, positionMs }: ZoomStripProps) {
  const area = useMemo(() => <path d={strip.areaPaths.join('')} />, [strip]);
  const marks = useMemo(
    () => (
      <>
        {strip.ticks.map(({ ratio, label }) => (
          <div
            className="absolute bottom-0 -ml-8 flex h-5 w-16 flex-col items-center"
            key={ratio}
            style={{ left: `${ratio * 100}%` }}
          >
            <span className="h-1 w-px bg-[var(--muted)]" />
            <span className="text-[11px] leading-4 text-[var(--muted)] tabular-nums">{label}</span>
          </div>
        ))}
        {strip.breaks.map(({ ratio, label }) => (
          <div
            className="absolute top-0 bottom-5 -ml-12 flex w-24 flex-col items-center"
            key={ratio}
            style={{ left: `${ratio * 100}%` }}
          >
            <span className="rounded-sm bg-[var(--surface)] px-1 text-[11px] leading-4 text-[var(--muted)]">
              {label}
            </span>
            <span className="flex-1 border-l border-dashed border-[var(--muted)]" />
          </div>
        ))}
      </>
    ),
    [strip]
  );

  const windowStartMs = positionMs - ZOOM_SPAN_MS / 2;
  const transform = `translateX(${((strip.startMs - windowStartMs) / strip.durationMs) * 100}%)`;
  const viewBox = `0 0 ${SPEED_PATH_WIDTH} ${SPEED_PATH_HEIGHT}`;

  return (
    <>
      <div className="absolute inset-x-0 top-0 bottom-5 overflow-hidden">
        <svg
          aria-hidden="true"
          className="absolute inset-y-0 left-0 h-full w-[300%] max-w-none will-change-transform"
          fill="var(--chart-bar)"
          preserveAspectRatio="none"
          style={{ transform }}
          viewBox={viewBox}
        >
          {area}
        </svg>
      </div>
      <div className="absolute top-0 bottom-5 left-0 w-1/2 overflow-hidden">
        <svg
          aria-hidden="true"
          className="absolute inset-y-0 left-0 h-full w-[600%] max-w-none will-change-transform"
          fill="var(--accent)"
          preserveAspectRatio="none"
          style={{ transform }}
          viewBox={viewBox}
        >
          {area}
        </svg>
      </div>
      <div className="absolute inset-y-0 left-0 w-[300%] will-change-transform" style={{ transform }}>
        {marks}
      </div>
    </>
  );
}
