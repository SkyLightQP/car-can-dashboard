const KST_OFFSET_MINUTES = 9 * 60;
export const DAY_MS = 24 * 60 * 60 * 1000;

export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export function kstToday(): string {
  return new Date(Date.now() + KST_OFFSET_MINUTES * 60_000).toISOString().slice(0, 10);
}

export function dateRangeEndingOn(lastDate: string, days: number): { from: string; to: string } {
  const firstDayTime = Date.parse(`${lastDate}T00:00:00Z`) - (days - 1) * DAY_MS;
  return { from: new Date(firstDayTime).toISOString().slice(0, 10), to: lastDate };
}

export function kstDateRangeEndingToday(days: number): { from: string; to: string } {
  return dateRangeEndingOn(kstToday(), days);
}

/**
 * ISO 문자열을 한국 시간 기준의 고정 형식으로 만든다.
 *
 * toLocaleString 은 쓰지 않는다. Node 와 브라우저의 ICU 구현이 ko-KR 의
 * 오전/오후 표기를 다르게 내서(서버 'PM', 클라이언트 '오후') SSR 하이드레이션
 * 불일치를 일으키기 때문이다. getUTC* 로만 조립해 환경 차이가 개입할 여지를 없앤다.
 */
export function formatKstDateTime(iso: string): string {
  const time = new Date(iso).getTime();

  if (Number.isNaN(time)) {
    return '';
  }

  const shifted = new Date(time + KST_OFFSET_MINUTES * 60_000);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const hour = String(shifted.getUTCHours()).padStart(2, '0');
  const minute = String(shifted.getUTCMinutes()).padStart(2, '0');

  return `${year}년 ${month}월 ${day}일 ${hour}:${minute}`;
}

export function formatKstShortDateTime(iso: string): string {
  const formatted = formatKstDateTime(iso);
  return formatted ? formatted.replace(/^\d{4}년 /, '') : '';
}

export function kstDateOf(iso: string): string {
  return new Date(Date.parse(iso) + KST_OFFSET_MINUTES * 60_000).toISOString().slice(0, 10);
}

export function formatMonthDay(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  return `${Number(month)}월 ${Number(day)}일`;
}

export function formatKstDate(iso: string): string {
  const formatted = formatKstDateTime(iso);
  return formatted ? formatted.replace(/ \d{2}:\d{2}$/, '') : '';
}

export function formatKstTime(epochMs: number): string {
  const shifted = new Date(epochMs + KST_OFFSET_MINUTES * 60_000);
  const hour = String(shifted.getUTCHours()).padStart(2, '0');
  const minute = String(shifted.getUTCMinutes()).padStart(2, '0');
  const second = String(shifted.getUTCSeconds()).padStart(2, '0');

  return `${hour}:${minute}:${second}`;
}

export function formatKstHourMinute(iso: string): string {
  return formatKstTime(Date.parse(iso)).slice(0, 5);
}
