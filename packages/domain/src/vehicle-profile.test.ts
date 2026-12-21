import { describe, expect, it } from 'vitest';

import { vehicleProfileOf } from './vehicle-profile';

describe('vehicleProfileOf', () => {
  it('설정한 모델명과 번호판을 쓴다', () => {
    const profile = vehicleProfileOf({ model: '아반떼 CN7', plateNumber: '12가 3456' });

    expect(profile.model).toBe('아반떼 CN7');
    expect(profile.plateNumber).toBe('12가 3456');
  });

  it('모델명과 번호판이 비어 있어도 빈 칸으로 두지 않는다', () => {
    const profile = vehicleProfileOf({ model: '', plateNumber: '' });

    expect(profile.model).not.toBe('');
    expect(profile.plateNumber).not.toBe('');
  });
});
