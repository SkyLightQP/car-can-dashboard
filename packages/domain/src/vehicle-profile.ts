import type { VehicleSettingsView } from '@car-can-collector/trpc';
import type { VehicleProfile } from './types/dashboard';

export function vehicleProfileOf({
  model,
  plateNumber,
}: Pick<VehicleSettingsView, 'model' | 'plateNumber'>): VehicleProfile {
  return {
    model: model || '차량 모델 미설정',
    plateNumber: plateNumber || '번호판 미설정',
  };
}
