import type { DriveReplaySession } from '@car-can-collector/trpc';
import { describe, expect, it } from 'vitest';

import { playedRatioOf, toReplaySegments } from './drive-replay';

function session(startedAt: string, endedAt: string): DriveReplaySession {
  const startMs = Date.parse(startedAt);
  return {
    startedAt,
    endedAt,
    points: [
      { t: startMs, speedKph: 0, accelPct: 0, brakeBar: 0, steeringDeg: 0 },
      { t: Date.parse(endedAt), speedKph: 30, accelPct: 10, brakeBar: 0, steeringDeg: 0 },
    ],
  };
}

describe('toReplaySegments', () => {
  it('각 구간의 시작 오프셋은 앞선 구간 길이의 합이다', () => {
    const sessions = [
      session('2026-12-16T00:00:00Z', '2026-12-16T00:10:00Z'),
      session('2026-12-16T01:00:00Z', '2026-12-16T01:05:00Z'),
      session('2026-12-16T02:00:00Z', '2026-12-16T02:20:00Z'),
    ];

    const segments = toReplaySegments(sessions);

    expect(segments.map(({ offsetMs }) => offsetMs)).toEqual([0, 600_000, 900_000]);
    expect(segments.map(({ durationMs }) => durationMs)).toEqual([600_000, 300_000, 1_200_000]);
    expect(segments.map(({ session: segmentSession }) => segmentSession)).toEqual(sessions);
  });

  it('구간 사이의 쉬는 시간은 오프셋에 넣지 않는다', () => {
    const sessions = [
      session('2026-12-16T00:00:00Z', '2026-12-16T00:01:00Z'),
      session('2026-12-16T09:00:00Z', '2026-12-16T09:01:00Z'),
    ];

    expect(toReplaySegments(sessions)[1].offsetMs).toBe(60_000);
  });

  it('길이가 1초 미만인 구간도 1초로 계산해 다음 오프셋에 반영한다', () => {
    const sessions = [
      session('2026-12-16T00:00:00Z', '2026-12-16T00:00:00Z'),
      session('2026-12-16T00:05:00Z', '2026-12-16T00:06:00Z'),
    ];

    expect(toReplaySegments(sessions).map(({ offsetMs }) => offsetMs)).toEqual([0, 1000]);
  });

  it('구간이 없으면 빈 목록이다', () => {
    expect(toReplaySegments([])).toEqual([]);
  });
});

describe('playedRatioOf', () => {
  const segment = { offsetMs: 60_000, durationMs: 120_000 };

  it('구간 안의 재생 위치를 0 과 1 사이 비율로 돌려준다', () => {
    expect(playedRatioOf(segment, 60_000)).toBe(0);
    expect(playedRatioOf(segment, 120_000)).toBe(0.5);
    expect(playedRatioOf(segment, 180_000)).toBe(1);
  });

  it('구간 앞은 0, 구간 뒤는 1 로 고정한다', () => {
    expect(playedRatioOf(segment, 0)).toBe(0);
    expect(playedRatioOf(segment, 500_000)).toBe(1);
  });
});
