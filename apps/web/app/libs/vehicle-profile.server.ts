import type { VehicleProfile } from '@car-can-collector/domain/types/dashboard';
import { parseRecommendedTirePsi, vehicleProfileOf } from '@car-can-collector/domain/vehicle-profile';

export function readRecommendedTirePsi(): number {
  const configured = process.env.VEHICLE_RECOMMENDED_TIRE_PSI;
  const psi = parseRecommendedTirePsi(configured);
  if (psi === null) {
    throw new Error(`VEHICLE_RECOMMENDED_TIRE_PSI 는 0보다 큰 숫자여야 합니다: ${configured}`);
  }
  return psi;
}

export function readVehicleProfile(): VehicleProfile {
  return vehicleProfileOf({ model: process.env.VEHICLE_MODEL, plateNumber: process.env.VEHICLE_PLATE_NUMBER });
}
