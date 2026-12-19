import type { DailyTrips, LastTrip, MaintenanceAlerts, VehicleStatus } from '@car-can-collector/trpc';
import { toMaintenanceAlerts } from './maintenance';
import { RECENT_DAYS, summarizeRecentWeek, toDailyTripPoints, todayDriveOf } from './trip-stats';
import type { BatteryReading, DailyTrip, MaintenanceAlert, TireReading, WeeklySummary } from './types/dashboard';
import { toBatteryReading, toTireReadings } from './vehicle-readings';

export interface DashboardOverviewSources {
  status: VehicleStatus | null;
  dailyTrips: DailyTrips;
  lastDrive: LastTrip | null;
  maintenanceAlerts: MaintenanceAlerts;
}

export interface DashboardOverview {
  odometerKm: number | null;
  engineOn: boolean | null;
  tireReadings: TireReading[];
  battery: BatteryReading | null;
  dailyTrips: DailyTrip[];
  weeklySummary: WeeklySummary;
  todayDrive: DailyTrip | null;
  lastDrive: LastTrip | null;
  maintenanceAlerts: MaintenanceAlert[];
}

export function toDashboardOverview(
  { status, dailyTrips, lastDrive, maintenanceAlerts }: DashboardOverviewSources,
  recommendedTirePsi: number
): DashboardOverview {
  const dailyTripPoints = toDailyTripPoints(dailyTrips);

  return {
    odometerKm: status?.odometerKm ?? null,
    engineOn: status?.engineOn ?? null,
    tireReadings: toTireReadings(status, recommendedTirePsi),
    battery: toBatteryReading(status),
    dailyTrips: dailyTripPoints.slice(-RECENT_DAYS),
    weeklySummary: summarizeRecentWeek(dailyTripPoints),
    todayDrive: todayDriveOf(dailyTripPoints),
    lastDrive,
    maintenanceAlerts: toMaintenanceAlerts(maintenanceAlerts),
  };
}
