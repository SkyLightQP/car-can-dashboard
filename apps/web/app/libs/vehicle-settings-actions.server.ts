import type { CollectorClient } from '@/libs/collector-client.server';
import { toCollectorErrorMessage } from '@/libs/collector-error.server';
import type { VehicleSettingsActionResult, VehicleSettingsIntent } from '@car-can-collector/domain/vehicle-settings';

export async function runVehicleSettingsIntent(
  collector: CollectorClient,
  payload: VehicleSettingsIntent
): Promise<VehicleSettingsActionResult> {
  try {
    await collector.settings.vehicle.update.mutate(payload.settings);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCollectorErrorMessage(error) };
  }
}
