import type { VehicleSettingsView } from '@car-can-collector/trpc';
import { describe, expect, it } from 'vitest';

import { checkVehicleSettingsDraft } from './vehicle-settings';

function settings(overrides: Partial<VehicleSettingsView> = {}): VehicleSettingsView {
  return { model: '아반떼 CN7', plateNumber: '12가 3456', recommendedTirePsi: 35, ...overrides };
}

describe('checkVehicleSettingsDraft', () => {
  it('권장 타이어 공기압은 0보다 크고 100 이하여야 한다', () => {
    const psiInvalid = (recommendedTirePsi: number) =>
      checkVehicleSettingsDraft(settings({ recommendedTirePsi }), settings()).invalid.recommendedTirePsi;

    expect(psiInvalid(0.1)).toBe(false);
    expect(psiInvalid(32.5)).toBe(false);
    expect(psiInvalid(100)).toBe(false);
    expect(psiInvalid(0)).toBe(true);
    expect(psiInvalid(-1)).toBe(true);
    expect(psiInvalid(100.1)).toBe(true);
    expect(psiInvalid(NaN)).toBe(true);
  });

  it('저장된 값과 다를 때만 변경으로 본다', () => {
    expect(checkVehicleSettingsDraft(settings(), settings()).changed).toBe(false);
    expect(checkVehicleSettingsDraft(settings({ model: '쏘나타 DN8' }), settings()).changed).toBe(true);
    expect(checkVehicleSettingsDraft(settings({ plateNumber: '' }), settings()).changed).toBe(true);
    expect(checkVehicleSettingsDraft(settings({ recommendedTirePsi: 36 }), settings()).changed).toBe(true);
    expect(checkVehicleSettingsDraft(settings({ recommendedTirePsi: NaN }), settings()).changed).toBe(true);
  });

  it('앞뒤 공백만 다르면 서버가 같은 값으로 저장하므로 변경으로 보지 않는다', () => {
    const draft = settings({ model: ' 아반떼 CN7 ', plateNumber: '12가 3456  ' });

    expect(checkVehicleSettingsDraft(draft, settings()).changed).toBe(false);
  });
});
