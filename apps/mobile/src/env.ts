import { parseRecommendedTirePsi, vehicleProfileOf } from '@car-can-collector/domain/vehicle-profile';

function requiredValue(name: string, configured: string | undefined): string {
  if (!configured) {
    throw new Error(`${name} 값이 비어 있습니다.`);
  }
  return configured;
}

function recommendedTirePsiOf(configured: string | undefined): number {
  const psi = parseRecommendedTirePsi(configured);
  if (psi === null) {
    throw new Error(`EXPO_PUBLIC_VEHICLE_RECOMMENDED_TIRE_PSI 는 0보다 큰 숫자여야 합니다: ${configured}`);
  }
  return psi;
}

export const env = {
  collectorTrpcUrl: requiredValue('EXPO_PUBLIC_COLLECTOR_TRPC_URL', process.env.EXPO_PUBLIC_COLLECTOR_TRPC_URL),
  collectorAuthUrl: requiredValue('EXPO_PUBLIC_COLLECTOR_AUTH_URL', process.env.EXPO_PUBLIC_COLLECTOR_AUTH_URL),
  appOrigin: requiredValue('EXPO_PUBLIC_APP_ORIGIN', process.env.EXPO_PUBLIC_APP_ORIGIN),
  vehicleProfile: vehicleProfileOf({
    model: process.env.EXPO_PUBLIC_VEHICLE_MODEL,
    plateNumber: process.env.EXPO_PUBLIC_VEHICLE_PLATE_NUMBER,
  }),
  recommendedTirePsi: recommendedTirePsiOf(process.env.EXPO_PUBLIC_VEHICLE_RECOMMENDED_TIRE_PSI),
};
