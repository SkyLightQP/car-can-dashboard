import type { DriveReplaySession } from '@car-can-collector/trpc';
import { describe, expect, it } from 'vitest';

import { playedRatioOf, sampleReplay, speedGridKph, toReplaySegments, toZoomStrip, zoomAnchorMs } from './drive-replay';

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

function sessionWithSpeeds(
  startedAt: string,
  endedAt: string,
  speeds: [seconds: number, kph: number][]
): DriveReplaySession {
  const startMs = Date.parse(startedAt);
  return {
    startedAt,
    endedAt,
    points: speeds.map(([seconds, speedKph]) => ({
      t: startMs + seconds * 1000,
      speedKph,
      accelPct: speedKph / 2,
      brakeBar: 0,
      steeringDeg: -speedKph,
    })),
  };
}

describe('sampleReplay', () => {
  const morning = sessionWithSpeeds('2026-12-16T00:00:00Z', '2026-12-16T00:01:00Z', [
    [10, 20],
    [20, 40],
    [40, 80],
    [50, 60],
  ]);
  const noon = sessionWithSpeeds('2026-12-16T03:00:00Z', '2026-12-16T03:01:00Z', [
    [0, 0],
    [60, 90],
  ]);
  const sessions = [morning, noon];

  it('두 점 사이의 위치는 시간 비율로 보간한다', () => {
    expect(sampleReplay(sessions, 25_000)).toEqual({
      sessionIndex: 0,
      point: { t: Date.parse('2026-12-16T00:00:25Z'), speedKph: 50, accelPct: 25, brakeBar: 0, steeringDeg: -50 },
    });
  });

  it('점이 찍힌 시각에서는 그 점의 값을 돌려준다', () => {
    expect(sampleReplay(sessions, 40_000).point).toEqual(morning.points[2]);
  });

  it('첫 점보다 앞선 위치는 첫 점을 돌려준다', () => {
    expect(sampleReplay(sessions, 3_000)).toEqual({ sessionIndex: 0, point: morning.points[0] });
    expect(sampleReplay(sessions, -5_000)).toEqual({ sessionIndex: 0, point: morning.points[0] });
  });

  it('구간의 마지막 점을 지난 위치는 마지막 점을 돌려준다', () => {
    expect(sampleReplay(sessions, 55_000)).toEqual({ sessionIndex: 0, point: morning.points[3] });
  });

  it('첫 구간의 길이를 넘은 위치는 둘째 구간에서 찾는다', () => {
    expect(sampleReplay(sessions, 60_000)).toEqual({ sessionIndex: 1, point: noon.points[0] });
    expect(sampleReplay(sessions, 80_000)).toMatchObject({
      sessionIndex: 1,
      point: { t: Date.parse('2026-12-16T03:00:20Z'), speedKph: 30 },
    });
  });

  it('하루의 끝을 넘은 위치는 마지막 구간의 마지막 점을 돌려준다', () => {
    expect(sampleReplay(sessions, 999_000).point).toMatchObject({
      t: Date.parse('2026-12-16T03:01:00Z'),
      speedKph: 90,
    });
  });
});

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

describe('zoomAnchorMs', () => {
  it('재생 위치에서 가장 가까운 1분의 배수를 고른다', () => {
    expect(zoomAnchorMs(0)).toBe(0);
    expect(zoomAnchorMs(29_000)).toBe(0);
    expect(zoomAnchorMs(31_000)).toBe(60_000);
    expect(zoomAnchorMs(149_000)).toBe(120_000);
    expect(zoomAnchorMs(151_000)).toBe(180_000);
  });
});

describe('speedGridKph', () => {
  it('최고 속도보다 낮은 50 의 배수를 돌려준다', () => {
    expect(speedGridKph(132)).toEqual([50, 100]);
    expect(speedGridKph(151)).toEqual([50, 100, 150]);
  });

  it('최고 속도와 같은 배수는 넣지 않는다', () => {
    expect(speedGridKph(100)).toEqual([50]);
    expect(speedGridKph(40)).toEqual([]);
  });
});

describe('toZoomStrip', () => {
  function areaPointsOf(path: string): [x: number, y: number][] {
    const corners = [...path.matchAll(/(-?[\d.]+),([\d.]+)/g)];
    return corners.slice(1, -1).map(([, x, y]) => [Number(x), Number(y)]);
  }

  function tickSecondsOf(ticks: { ratio: number }[]): number[] {
    return ticks.map(({ ratio }) => Math.round(ratio * 180));
  }

  it('기준 위치 앞뒤로 90초씩 담는다', () => {
    const strip = toZoomStrip([session('2026-12-16T00:00:00Z', '2026-12-16T01:00:00Z')], 100, 1_200_000);

    expect(strip.startMs).toBe(1_110_000);
    expect(strip.durationMs).toBe(180_000);
  });

  it('눈금은 구간 시작이 어긋나 있어도 실제 시각의 15초 배수에 놓인다', () => {
    const drive = session('2026-12-16T00:00:20Z', '2026-12-16T00:20:20Z');

    expect(tickSecondsOf(toZoomStrip([drive], 100, 0).ticks)).toEqual([100, 115, 130, 145, 160, 175]);
  });

  it('눈금은 구간이 끝난 뒤에는 놓이지 않는다', () => {
    const drive = session('2026-12-16T00:00:20Z', '2026-12-16T00:00:50Z');

    expect(tickSecondsOf(toZoomStrip([drive], 100, 0).ticks)).toEqual([100, 115]);
  });

  it('두 구간이 만나는 위치에 쉬는 구간을 표시하고 영역은 구간마다 나눈다', () => {
    const sessions = [
      session('2026-12-16T00:00:00Z', '2026-12-16T00:10:00Z'),
      session('2026-12-16T01:00:00Z', '2026-12-16T01:10:00Z'),
    ];

    const strip = toZoomStrip(sessions, 60, 600_000);

    expect(strip.breaks.map(({ ratio }) => ratio)).toEqual([0.5]);
    expect(strip.areaPaths.map(areaPointsOf)).toEqual([
      [
        [-2833.3, 100],
        [500, 50],
      ],
      [
        [500, 100],
        [3833.3, 50],
      ],
    ]);
  });

  it('쉬는 구간이 범위 밖에 있으면 표시하지 않는다', () => {
    const sessions = [
      session('2026-12-16T00:00:00Z', '2026-12-16T00:30:00Z'),
      session('2026-12-16T01:00:00Z', '2026-12-16T01:30:00Z'),
    ];

    const strip = toZoomStrip(sessions, 60, 600_000);

    expect(strip.breaks).toEqual([]);
    expect(strip.areaPaths).toHaveLength(1);
  });

  it('쉬는 구간 양쪽의 눈금이 겹칠 만큼 가까우면 앞의 눈금만 남긴다', () => {
    const sessions = [
      session('2026-12-16T00:00:00Z', '2026-12-16T00:10:05Z'),
      session('2026-12-16T00:59:55Z', '2026-12-16T01:10:00Z'),
    ];

    expect(tickSecondsOf(toZoomStrip(sessions, 60, 600_000).ticks)).toEqual([
      0, 15, 30, 45, 60, 75, 90, 115, 130, 145, 160, 175,
    ]);
  });

  it('빠진 눈금이 아니라 남긴 눈금과의 간격으로 다음 눈금을 고른다', () => {
    const sessions = [
      session('2026-12-16T00:00:00Z', '2026-12-16T00:00:01Z'),
      session('2026-12-16T00:00:06Z', '2026-12-16T00:00:16Z'),
      session('2026-12-16T00:00:21Z', '2026-12-16T00:00:31Z'),
    ];

    expect(tickSecondsOf(toZoomStrip(sessions, 60, 0).ticks)).toEqual([90, 110]);
  });

  it('영역은 범위 안의 점과 양쪽 바깥의 점 하나씩만 쓴다', () => {
    const drive = sessionWithSpeeds(
      '2026-12-16T00:00:00Z',
      '2026-12-16T01:00:00Z',
      Array.from({ length: 61 }, (_, minute) => [minute * 60, minute])
    );

    expect(toZoomStrip([drive], 100, 1_800_000).areaPaths.map(areaPointsOf)).toEqual([
      [
        [-166.7, 72],
        [166.7, 71],
        [500, 70],
        [833.3, 69],
        [1166.7, 68],
      ],
    ]);
  });

  it('하루가 1분보다 짧으면 주행한 만큼만 채운다', () => {
    const drive = session('2026-12-16T00:00:20Z', '2026-12-16T00:00:40Z');

    const strip = toZoomStrip([drive], 60, 0);

    expect(strip.areaPaths.map(areaPointsOf)).toEqual([
      [
        [500, 100],
        [611.1, 50],
      ],
    ]);
    expect(tickSecondsOf(strip.ticks)).toEqual([100]);
    expect(strip.breaks).toEqual([]);
  });
});
