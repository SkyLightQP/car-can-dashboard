import type { UpdateVehicleSettingsInput, VehicleSettingsView } from '@car-can-collector/trpc';

export type VehicleSettingsIntent = { intent: 'updateVehicleSettings'; settings: UpdateVehicleSettingsInput };

export type VehicleSettingsActionResult = { ok: true } | { ok: false; error: string };

export const VEHICLE_SETTINGS_TEXT_MAX_LENGTH = 30;

export const RECOMMENDED_TIRE_PSI_MAX = 100;

export function isVehicleSettingsIntent(payload: { intent: string }): payload is VehicleSettingsIntent {
  return payload.intent === 'updateVehicleSettings';
}

export function checkVehicleSettingsDraft(
  draft: VehicleSettingsView,
  saved: VehicleSettingsView
): { invalid: { recommendedTirePsi: boolean }; changed: boolean } {
  const psi = draft.recommendedTirePsi;
  return {
    invalid: {
      recommendedTirePsi: Number.isNaN(psi) || psi <= 0 || psi > RECOMMENDED_TIRE_PSI_MAX,
    },
    changed:
      draft.model.trim() !== saved.model ||
      draft.plateNumber.trim() !== saved.plateNumber ||
      psi !== saved.recommendedTirePsi,
  };
}
