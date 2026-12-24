import type { DriveReplay, DriveReplayPoint, DriveReplaySession } from '@car-can-collector/trpc';

import { formatKstTime } from './datetime';

export const REPLAY_SPEEDS = [1, 4, 16] as const;

export type ReplaySpeed = (typeof REPLAY_SPEEDS)[number];

export interface ReplayFrame {
  sessionIndex: number;
  point: DriveReplayPoint;
}

const MIN_SESSION_MS = 1000;
const MINUTE_MS = 60_000;

export const SPEED_GAUGE_MAX_KPH = 160;
export const ACCEL_GAUGE_MAX_PCT = 100;
export const BRAKE_GAUGE_MAX_BAR = 80;

export function replayDurationMs(session: DriveReplaySession): number {
  'worklet';
  return Math.max(Date.parse(session.endedAt) - Date.parse(session.startedAt), MIN_SESSION_MS);
}

export function replayTotalMs(sessions: DriveReplay): number {
  'worklet';
  return sessions.reduce((sum, session) => sum + replayDurationMs(session), 0);
}

function pointIndexAt(points: DriveReplayPoint[], time: number): number {
  'worklet';
  let low = 0;
  let high = points.length;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (points[middle].t < time) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }

  return low;
}

export function sampleReplay(sessions: DriveReplay, positionMs: number): ReplayFrame {
  'worklet';
  let remainingMs = Math.min(Math.max(positionMs, 0), replayTotalMs(sessions));
  let sessionIndex = 0;

  while (sessionIndex < sessions.length - 1 && remainingMs >= replayDurationMs(sessions[sessionIndex])) {
    remainingMs -= replayDurationMs(sessions[sessionIndex]);
    sessionIndex += 1;
  }

  const { points, startedAt } = sessions[sessionIndex];
  const time = Date.parse(startedAt) + remainingMs;
  const nextIndex = pointIndexAt(points, time);

  if (nextIndex === points.length) {
    return { sessionIndex, point: points[points.length - 1] };
  }
  if (nextIndex === 0) {
    return { sessionIndex, point: points[0] };
  }

  const before = points[nextIndex - 1];
  const after = points[nextIndex];
  const ratio = (time - before.t) / (after.t - before.t);
  const lerp = (from: number, to: number) => from + (to - from) * ratio;

  return {
    sessionIndex,
    point: {
      t: time,
      speedKph: lerp(before.speedKph, after.speedKph),
      accelPct: lerp(before.accelPct, after.accelPct),
      brakeBar: lerp(before.brakeBar, after.brakeBar),
      steeringDeg: lerp(before.steeringDeg, after.steeringDeg),
    },
  };
}

export function formatGapLabel(gapMs: number): string {
  const totalMinutes = Math.max(Math.round(gapMs / MINUTE_MS), 1);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}분`;
  }
  return minutes === 0 ? `${hours}시간` : `${hours}시간 ${minutes}분`;
}

export const SPEED_PATH_WIDTH = 1000;
export const SPEED_PATH_HEIGHT = 100;

export function replaySpeedCeilingKph(sessions: DriveReplay): number {
  const peak = sessions.reduce(
    (max, session) => session.points.reduce((sessionMax, point) => Math.max(sessionMax, point.speedKph), max),
    0
  );
  return Math.max(peak, 40);
}

interface PlacedSession {
  session: DriveReplaySession;
  durationMs: number;
  offsetMs: number;
  parkedMs: number;
}

function placeSessions(sessions: DriveReplay): PlacedSession[] {
  const durations = sessions.map(replayDurationMs);

  return sessions.map((session, index) => ({
    session,
    durationMs: durations[index],
    offsetMs: durations.slice(0, index).reduce((sum, durationMs) => sum + durationMs, 0),
    parkedMs: index === 0 ? 0 : Date.parse(session.startedAt) - Date.parse(sessions[index - 1].endedAt),
  }));
}

function speedAreaPath(
  { session, durationMs, offsetMs }: PlacedSession,
  ceilingKph: number,
  view: { startMs: number; durationMs: number }
): string {
  const sessionStart = Date.parse(session.startedAt);
  const viewStart = sessionStart + view.startMs - offsetMs;
  const firstIndex = Math.max(pointIndexAt(session.points, viewStart) - 1, 0);
  const lastIndex = pointIndexAt(session.points, viewStart + view.durationMs);
  const viewPoints = session.points.slice(firstIndex, lastIndex + 1);

  const toX = (t: number) => {
    const positionMs = offsetMs + Math.min(Math.max(t - sessionStart, 0), durationMs);
    return (((positionMs - view.startMs) / view.durationMs) * SPEED_PATH_WIDTH).toFixed(1);
  };
  const toY = (kph: number) =>
    (SPEED_PATH_HEIGHT - Math.min(Math.max(kph / ceilingKph, 0), 1) * SPEED_PATH_HEIGHT).toFixed(1);

  const line = viewPoints.map((point) => `L${toX(point.t)},${toY(point.speedKph)}`).join('');
  const firstX = viewPoints.length > 0 ? toX(viewPoints[0].t) : '0';
  const lastX = viewPoints.length > 0 ? toX(viewPoints[viewPoints.length - 1].t) : '0';

  return `M${firstX},${SPEED_PATH_HEIGHT}${line}L${lastX},${SPEED_PATH_HEIGHT}Z`;
}

export function toReplaySegments(sessions: DriveReplay) {
  const ceilingKph = replaySpeedCeilingKph(sessions);

  return placeSessions(sessions).map((placed) => ({
    ...placed,
    path: speedAreaPath(placed, ceilingKph, { startMs: placed.offsetMs, durationMs: placed.durationMs }),
  }));
}

export function playedRatioOf(segment: { offsetMs: number; durationMs: number }, positionMs: number): number {
  'worklet';
  return Math.min(Math.max((positionMs - segment.offsetMs) / segment.durationMs, 0), 1);
}

export const ZOOM_SPAN_MS = MINUTE_MS;

const ZOOM_TICK_MS = 15_000;
const MIN_TICK_GAP_MS = 12_000;
const ZOOM_STRIP_SPANS = 3;
const SPEED_GRID_STEP_KPH = 50;

interface ZoomStripMark {
  ratio: number;
  label: string;
}

export interface ZoomStrip {
  startMs: number;
  durationMs: number;
  areaPaths: string[];
  ticks: ZoomStripMark[];
  breaks: ZoomStripMark[];
}

export function zoomAnchorMs(positionMs: number): number {
  return Math.round(positionMs / ZOOM_SPAN_MS) * ZOOM_SPAN_MS;
}

export function speedGridKph(ceilingKph: number): number[] {
  return Array.from(
    { length: Math.ceil(ceilingKph / SPEED_GRID_STEP_KPH) - 1 },
    (_, index) => (index + 1) * SPEED_GRID_STEP_KPH
  );
}

export function toZoomStrip(sessions: DriveReplay, ceilingKph: number, anchorMs: number): ZoomStrip {
  const durationMs = ZOOM_SPAN_MS * ZOOM_STRIP_SPANS;
  const startMs = anchorMs - durationMs / 2;
  const endMs = startMs + durationMs;
  const toRatio = (positionMs: number) => (positionMs - startMs) / durationMs;

  const nearbySessions = placeSessions(sessions).filter(
    (placed) => placed.offsetMs < endMs && placed.offsetMs + placed.durationMs > startMs
  );

  const areaPaths = nearbySessions.map((placed) => speedAreaPath(placed, ceilingKph, { startMs, durationMs }));

  const ticks = nearbySessions
    .flatMap((placed) => {
      const sessionStart = Date.parse(placed.session.startedAt);
      const firstTick = Math.ceil((sessionStart + Math.max(startMs - placed.offsetMs, 0)) / ZOOM_TICK_MS);
      const lastTick = Math.floor((sessionStart + Math.min(endMs - placed.offsetMs, placed.durationMs)) / ZOOM_TICK_MS);

      return Array.from({ length: lastTick - firstTick + 1 }, (_, index) => {
        const time = (firstTick + index) * ZOOM_TICK_MS;
        return { positionMs: placed.offsetMs + time - sessionStart, label: formatKstTime(time) };
      });
    })
    .reduce<{ positionMs: number; label: string }[]>((spacedTicks, tick) => {
      const previous = spacedTicks.at(-1);
      const isCrowded = previous !== undefined && tick.positionMs - previous.positionMs < MIN_TICK_GAP_MS;
      return isCrowded ? spacedTicks : [...spacedTicks, tick];
    }, [])
    .map(({ positionMs, label }) => ({ ratio: toRatio(positionMs), label }));

  const breaks = nearbySessions
    .filter(({ offsetMs }) => offsetMs > Math.max(startMs, 0))
    .map(({ offsetMs, parkedMs }) => ({ ratio: toRatio(offsetMs), label: formatGapLabel(parkedMs) }));

  return { startMs, durationMs, areaPaths, ticks, breaks };
}
