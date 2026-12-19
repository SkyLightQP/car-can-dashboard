import type { VehicleProfile } from './types/dashboard';

const DEFAULT_RECOMMENDED_TIRE_PSI = 35;

export function parseRecommendedTirePsi(configured: string | undefined): number | null {
  if (!configured) return DEFAULT_RECOMMENDED_TIRE_PSI;

  const psi = Number(configured);
  if (!Number.isFinite(psi) || psi <= 0) return null;
  return psi;
}

export function vehicleProfileOf(configured: {
  model: string | undefined;
  plateNumber: string | undefined;
}): VehicleProfile {
  return {
    name: '내 차량',
    model: configured.model || '차량 모델 미설정',
    plateNumber: configured.plateNumber || '번호판 미설정',
  };
}
