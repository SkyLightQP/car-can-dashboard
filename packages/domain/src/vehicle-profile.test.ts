import { describe, expect, it } from 'vitest';

import { parseRecommendedTirePsi, vehicleProfileOf } from './vehicle-profile';

describe('parseRecommendedTirePsi', () => {
  it('설정이 없거나 비어 있으면 기본값 35 psi 를 쓴다', () => {
    expect(parseRecommendedTirePsi(undefined)).toBe(35);
    expect(parseRecommendedTirePsi('')).toBe(35);
  });

  it('0보다 큰 숫자는 그대로 쓴다', () => {
    expect(parseRecommendedTirePsi('32.5')).toBe(32.5);
    expect(parseRecommendedTirePsi('0.1')).toBe(0.1);
    expect(parseRecommendedTirePsi(' 36 ')).toBe(36);
  });

  it('0 이하이거나 숫자가 아니면 null 이다', () => {
    expect(parseRecommendedTirePsi('0')).toBeNull();
    expect(parseRecommendedTirePsi('-3')).toBeNull();
    expect(parseRecommendedTirePsi('abc')).toBeNull();
    expect(parseRecommendedTirePsi('Infinity')).toBeNull();
  });
});

describe('vehicleProfileOf', () => {
  it('설정한 모델명과 번호판을 쓴다', () => {
    const profile = vehicleProfileOf({ model: '아반떼 CN7', plateNumber: '12가 3456' });

    expect(profile.model).toBe('아반떼 CN7');
    expect(profile.plateNumber).toBe('12가 3456');
  });

  it('빈 문자열은 설정하지 않은 것과 같게 기본값을 쓴다', () => {
    expect(vehicleProfileOf({ model: '', plateNumber: '' })).toEqual(
      vehicleProfileOf({ model: undefined, plateNumber: undefined })
    );
  });
});
