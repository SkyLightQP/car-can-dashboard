import { describe, expect, it } from 'vitest';

import { collectorErrorMessage } from './collector-error';

describe('collectorErrorMessage', () => {
  it('알 수 없는 코드와 코드가 없는 경우는 같은 연결 오류 안내를 쓴다', () => {
    expect(collectorErrorMessage('INTERNAL_SERVER_ERROR')).toBe(collectorErrorMessage(undefined));
    expect(collectorErrorMessage('TIMEOUT')).toBe(collectorErrorMessage(undefined));
  });

  it('입력 오류, 없는 항목, 로그인 만료는 각자 다른 안내를 쓴다', () => {
    const messages = ['BAD_REQUEST', 'NOT_FOUND', 'UNAUTHORIZED'].map(collectorErrorMessage);

    expect(new Set([...messages, collectorErrorMessage(undefined)]).size).toBe(4);
  });
});
