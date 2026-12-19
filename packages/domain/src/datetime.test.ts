import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  dateRangeEndingOn,
  formatKstDateTime,
  formatKstHourMinute,
  isIsoDate,
  kstDateOf,
  kstDateRangeEndingToday,
} from './datetime';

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

describe('isIsoDate', () => {
  it('연도-월-일 형식의 실제 날짜만 받는다', () => {
    expect(isIsoDate('2026-12-20')).toBe(true);
    expect(isIsoDate('2028-02-29')).toBe(true);
  });

  it('구분자나 자릿수가 다른 입력은 거부한다', () => {
    expect(isIsoDate('2026.12.20')).toBe(false);
    expect(isIsoDate('20261220')).toBe(false);
    expect(isIsoDate('2026-2-3')).toBe(false);
    expect(isIsoDate('')).toBe(false);
  });

  it('달력에 없는 날짜는 거부한다', () => {
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-02-29')).toBe(false);
    expect(isIsoDate('2026-13-01')).toBe(false);
  });
});

describe('dateRangeEndingOn', () => {
  it('마지막 날을 포함해 요청한 일수만큼의 범위를 돌려준다', () => {
    expect(dateRangeEndingOn('2026-12-16', 1)).toEqual({ from: '2026-12-16', to: '2026-12-16' });
    expect(dateRangeEndingOn('2026-12-16', 14)).toEqual({ from: '2026-12-03', to: '2026-12-16' });
  });

  it('월과 연도 경계를 넘는다', () => {
    expect(dateRangeEndingOn('2027-01-03', 7)).toEqual({ from: '2026-12-28', to: '2027-01-03' });
  });
});
