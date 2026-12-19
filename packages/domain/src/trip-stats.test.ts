import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  formatOneDecimal,
  hasDrivingTime,
  olderDailyTripRange,
  summarizeRecentDays,
  todayDriveOf,
  uniqueNewestFirst,
  weeklyTrendDistanceKm,
} from './trip-stats';
import type { DailyTrip } from './types/dashboard';

function dailyTrip(date: string, overrides: Partial<DailyTrip> = {}): DailyTrip {
  return {
    date,
    label: date,
    distanceKm: 0,
    avgSpeedKph: 0,
    maxSpeedKph: 0,
    drivingMinutes: 0,
    ...overrides,
  };
}

describe('summarizeRecentDays', () => {
  it('최근 7일만 합산하고 그 이전 날은 제외한다', () => {
    const trips = [
      dailyTrip('2026-12-07', { distanceKm: 500, maxSpeedKph: 200 }),
      dailyTrip('2026-12-08', { distanceKm: 500, maxSpeedKph: 200 }),
      dailyTrip('2026-12-09', { distanceKm: 10, maxSpeedKph: 60 }),
      dailyTrip('2026-12-10', { distanceKm: 0 }),
      dailyTrip('2026-12-11', { distanceKm: 20.5, maxSpeedKph: 95 }),
      dailyTrip('2026-12-12', { distanceKm: 0 }),
      dailyTrip('2026-12-13', { distanceKm: 4.5, maxSpeedKph: 40 }),
      dailyTrip('2026-12-14', { distanceKm: 0 }),
      dailyTrip('2026-12-15', { distanceKm: 15, maxSpeedKph: 80 }),
    ];

    expect(summarizeRecentDays(trips)).toEqual({ distanceKm: 50, drivenDays: 4, peakSpeedKph: 95 });
  });

  it('주행거리가 0인 날은 주행 시간이 있어도 주행한 날로 세지 않는다', () => {
    const trips = [
      dailyTrip('2026-12-14', { distanceKm: 0, drivingMinutes: 12 }),
      dailyTrip('2026-12-15', { distanceKm: 0.1, drivingMinutes: 0 }),
    ];

    expect(summarizeRecentDays(trips).drivenDays).toBe(1);
  });

  it('기록이 없으면 거리와 최고 속도와 주행일이 모두 0이다', () => {
    expect(summarizeRecentDays([])).toEqual({ distanceKm: 0, drivenDays: 0, peakSpeedKph: 0 });
  });
});

describe('hasDrivingTime', () => {
  it('주행 시간이 0분이면 주행 없음, 1분 이상이면 주행 있음으로 본다', () => {
    expect(hasDrivingTime(dailyTrip('2026-12-15', { drivingMinutes: 0 }))).toBe(false);
    expect(hasDrivingTime(dailyTrip('2026-12-15', { drivingMinutes: 1 }))).toBe(true);
  });
});

describe('todayDriveOf', () => {
  it('마지막 날에 주행 시간이 있으면 그날을 오늘 주행으로 돌려준다', () => {
    const today = dailyTrip('2026-12-16', { drivingMinutes: 25, distanceKm: 12 });

    expect(todayDriveOf([dailyTrip('2026-12-15'), today])).toBe(today);
  });

  it('마지막 날에 주행 시간이 없으면 이전 날 주행과 관계없이 null 이다', () => {
    const trips = [dailyTrip('2026-12-15', { drivingMinutes: 40 }), dailyTrip('2026-12-16', { distanceKm: 3 })];

    expect(todayDriveOf(trips)).toBeNull();
  });

  it('기록이 없으면 null 이다', () => {
    expect(todayDriveOf([])).toBeNull();
  });
});

describe('weeklyTrendDistanceKm', () => {
  it('주간 주행거리를 모두 더한다', () => {
    const weeks = [
      { weekLabel: '11월 4주', distanceKm: 120.5, avgSpeedKph: 40 },
      { weekLabel: '12월 1주', distanceKm: 0, avgSpeedKph: 0 },
      { weekLabel: '12월 2주', distanceKm: 79.5, avgSpeedKph: 35 },
    ];

    expect(weeklyTrendDistanceKm(weeks)).toBe(200);
    expect(weeklyTrendDistanceKm([])).toBe(0);
  });
});

describe('formatOneDecimal', () => {
  it('천 단위 구분 기호와 소수 한 자리로 표시한다', () => {
    expect(formatOneDecimal(1234.56)).toBe('1,234.6');
    expect(formatOneDecimal(12)).toBe('12.0');
    expect(formatOneDecimal(0)).toBe('0.0');
  });
});

describe('uniqueNewestFirst', () => {
  it('같은 날짜는 하나만 남기고 나중에 들어온 기록을 쓴다', () => {
    const firstPage = dailyTrip('2026-12-10', { distanceKm: 1 });
    const olderPageOverlap = dailyTrip('2026-12-10', { distanceKm: 2 });

    const result = uniqueNewestFirst([firstPage, dailyTrip('2026-12-11'), olderPageOverlap]);

    expect(result.map((trip) => trip.date)).toEqual(['2026-12-11', '2026-12-10']);
    expect(result[1]).toBe(olderPageOverlap);
  });

  it('최신 날짜가 먼저 오도록 정렬한다', () => {
    const result = uniqueNewestFirst([dailyTrip('2026-11-30'), dailyTrip('2026-12-02'), dailyTrip('2026-12-01')]);

    expect(result.map((trip) => trip.date)).toEqual(['2026-12-02', '2026-12-01', '2026-11-30']);
  });
});

describe('olderDailyTripRange', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function todayInKst(isoDate: string) {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(`${isoDate}T03:00:00Z`));
  }

  it('기준일 전날까지 14일 범위를 돌려준다', () => {
    todayInKst('2026-12-16');

    expect(olderDailyTripRange('2026-12-03')).toEqual({ from: '2026-11-19', to: '2026-12-02', hasMore: true });
  });

  it('365일 상한보다 오래된 날짜는 범위에서 잘라내고 더 불러올 기록이 없다고 알린다', () => {
    todayInKst('2026-12-16');

    expect(olderDailyTripRange('2025-12-25')).toEqual({ from: '2025-12-17', to: '2025-12-24', hasMore: false });
  });

  it('범위 시작이 상한일과 정확히 같으면 더 불러올 기록이 없다', () => {
    todayInKst('2026-12-16');

    expect(olderDailyTripRange('2025-12-31')).toEqual({ from: '2025-12-17', to: '2025-12-30', hasMore: false });
    expect(olderDailyTripRange('2026-01-01')).toEqual({ from: '2025-12-18', to: '2025-12-31', hasMore: true });
  });

  it('기준일이 상한일과 같거나 더 오래되면 불러올 범위가 없다', () => {
    todayInKst('2026-12-16');

    expect(olderDailyTripRange('2025-12-18')).toEqual({ from: '2025-12-17', to: '2025-12-17', hasMore: false });
    expect(olderDailyTripRange('2025-12-17')).toBeNull();
    expect(olderDailyTripRange('2025-01-01')).toBeNull();
  });

  it('기준일이 올바른 날짜가 아니면 예외 없이 불러올 범위가 없다', () => {
    todayInKst('2026-12-16');

    expect(olderDailyTripRange('not-a-date')).toBeNull();
    expect(olderDailyTripRange('2026-12-32')).toBeNull();
    expect(olderDailyTripRange('')).toBeNull();
  });

  it('365일 상한은 한국 시간 날짜를 기준으로 정한다', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T14:59:59.999Z'));
    expect(olderDailyTripRange('2025-12-17')).toEqual({ from: '2025-12-16', to: '2025-12-16', hasMore: false });

    vi.setSystemTime(new Date('2026-12-15T15:00:00.000Z'));
    expect(olderDailyTripRange('2025-12-17')).toBeNull();
  });
});
