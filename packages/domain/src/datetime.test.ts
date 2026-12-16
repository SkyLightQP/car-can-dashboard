import { afterEach, describe, expect, it, vi } from 'vitest';

import { formatKstDateTime, formatKstHourMinute, kstDateOf, kstDateRangeEndingToday } from './datetime';

describe('kstDateRangeEndingToday', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('한국 시간 자정을 기준으로 오늘 날짜가 바뀐다', () => {
    vi.useFakeTimers();

    vi.setSystemTime(new Date('2026-12-15T14:59:59.999Z'));
    expect(kstDateRangeEndingToday(1)).toEqual({ from: '2026-12-15', to: '2026-12-15' });

    vi.setSystemTime(new Date('2026-12-15T15:00:00.000Z'));
    expect(kstDateRangeEndingToday(1)).toEqual({ from: '2026-12-16', to: '2026-12-16' });
  });

  it('오늘을 포함해 요청한 일수만큼의 범위를 돌려준다', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-16T03:00:00Z'));

    expect(kstDateRangeEndingToday(7)).toEqual({ from: '2026-12-10', to: '2026-12-16' });
    expect(kstDateRangeEndingToday(14)).toEqual({ from: '2026-12-03', to: '2026-12-16' });
  });
});

describe('kstDateOf', () => {
  it('UTC 시각을 한국 날짜로 바꾼다', () => {
    expect(kstDateOf('2026-12-15T14:59:59Z')).toBe('2026-12-15');
    expect(kstDateOf('2026-12-15T15:00:00Z')).toBe('2026-12-16');
  });
});

describe('formatKstHourMinute', () => {
  it('한국 시간의 시와 분만 남기고 초는 버린다', () => {
    expect(formatKstHourMinute('2026-12-15T15:04:59Z')).toBe('00:04');
    expect(formatKstHourMinute('2026-12-16T05:30:00Z')).toBe('14:30');
  });
});

describe('formatKstDateTime', () => {
  it('해석할 수 없는 시각은 빈 문자열이다', () => {
    expect(formatKstDateTime('not-a-date')).toBe('');
  });
});
