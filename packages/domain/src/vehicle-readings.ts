import type { BatteryHistory, VehicleStatus } from '@car-can-collector/trpc';
import type { BatteryHistoryPoint, BatteryReading, StatusLevel, TirePosition, TireReading } from './types/dashboard';

const tireLabels: Record<TirePosition, string> = {
  frontLeft: '앞 왼쪽',
  frontRight: '앞 오른쪽',
  rearLeft: '뒤 왼쪽',
  rearRight: '뒤 오른쪽',
};

const TIRE_WARNING_DEVIATION_PSI = 3;
const TIRE_CRITICAL_DEVIATION_PSI = 6;
const TIRE_MARKER_PERCENT_PER_PSI = 10;

const RESTING_WARNING_VOLTAGE = 12.4;
const CHARGING_MIN_VOLTAGE = 12.6;
const CHARGING_MAX_VOLTAGE = 15;

export const BATTERY_CHECK_VOLTAGE = 12.2;
export const BATTERY_GAUGE_MIN_VOLTAGE = 11.5;
export const BATTERY_GAUGE_CHARGING_VOLTAGE = 13.2;
export const BATTERY_GAUGE_MAX_VOLTAGE = 14.8;
export const BATTERY_HISTORY_DAYS = 7;

function tireStatus(pressurePsi: number, recommendedPsi: number): StatusLevel {
  const deviation = Math.abs(pressurePsi - recommendedPsi);
  if (deviation > TIRE_CRITICAL_DEVIATION_PSI) return 'critical';
  if (deviation > TIRE_WARNING_DEVIATION_PSI) return 'warning';
  return 'normal';
}

function batteryStatus(voltage: number, engineOn: boolean): StatusLevel {
  if (engineOn) {
    return voltage < CHARGING_MIN_VOLTAGE || voltage > CHARGING_MAX_VOLTAGE ? 'warning' : 'normal';
  }
  if (voltage < BATTERY_CHECK_VOLTAGE) return 'critical';
  if (voltage < RESTING_WARNING_VOLTAGE) return 'warning';
  return 'normal';
}

export function toTireReadings(status: VehicleStatus | null, recommendedPsi: number): TireReading[] {
  const positions = Object.keys(tireLabels) as TirePosition[];

  return positions.map((position) => {
    const pressurePsi = status?.tires[position] ?? null;

    return {
      position,
      label: tireLabels[position],
      pressurePsi,
      recommendedPsi,
      status: pressurePsi === null ? null : tireStatus(pressurePsi, recommendedPsi),
    };
  });
}

export function toBatteryReading(status: VehicleStatus | null): BatteryReading | null {
  if (!status || status.batteryVoltageV === null) return null;

  return {
    voltage: status.batteryVoltageV,
    status: batteryStatus(status.batteryVoltageV, status.engineOn),
    measuredAt: status.measuredAt,
    engineOn: status.engineOn,
  };
}

export function toBatteryHistoryPoints(history: BatteryHistory): BatteryHistoryPoint[] {
  return history.map(({ date, voltageV }) => ({
    label: `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`,
    voltage: voltageV,
  }));
}

export function averageBatteryVoltage(history: BatteryHistoryPoint[]): number | null {
  const receivedVoltages = history.flatMap((point) => (point.voltage === null ? [] : [point.voltage]));
  if (!receivedVoltages.length) return null;

  return receivedVoltages.reduce((sum, voltage) => sum + voltage, 0) / receivedVoltages.length;
}

export function batteryGaugePercent(voltage: number): number {
  const share = (voltage - BATTERY_GAUGE_MIN_VOLTAGE) / (BATTERY_GAUGE_MAX_VOLTAGE - BATTERY_GAUGE_MIN_VOLTAGE);
  return Math.min(Math.max(share, 0), 1) * 100;
}

export const BATTERY_GAUGE_LOW_ZONE_PERCENT = batteryGaugePercent(BATTERY_CHECK_VOLTAGE);
export const BATTERY_GAUGE_NORMAL_ZONE_PERCENT =
  batteryGaugePercent(BATTERY_GAUGE_CHARGING_VOLTAGE) - batteryGaugePercent(BATTERY_CHECK_VOLTAGE);

export function batteryNote(battery: BatteryReading | null): string {
  if (!battery) return '전압 미수신';
  return battery.engineOn ? '시동 중 충전 전압' : `${BATTERY_CHECK_VOLTAGE}V 미만이면 점검 권장`;
}

export function engineStateText(engineOn: boolean | null): string {
  if (engineOn === null) return '-';
  return engineOn ? '켜짐' : '꺼짐';
}

export function tireDeviationOf(tire: TireReading): { deviationPsi: number; markerPercent: number } | null {
  if (tire.pressurePsi === null) return null;

  const deviationPsi = tire.pressurePsi - tire.recommendedPsi;
  return {
    deviationPsi,
    markerPercent: Math.min(Math.max(50 + deviationPsi * TIRE_MARKER_PERCENT_PER_PSI, 0), 100),
  };
}

export function formatPsiDeviation(deviationPsi: number): string {
  return `${deviationPsi > 0 ? '+' : ''}${deviationPsi.toFixed(1)}`;
}
