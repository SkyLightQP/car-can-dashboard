import type { DailyTrips, MaintenanceAlerts, VehicleStatus } from '@car-can-collector/trpc';
import { describe, expect, it } from 'vitest';

import { type DashboardOverviewSources, toDashboardOverview } from './dashboard-overview';

const RECOMMENDED_TIRE_PSI = 35;

function dailyTrips(distances: number[]): DailyTrips {
  return distances.map((distanceKm, index) => ({
    date: `2026-12-${String(index + 1).padStart(2, '0')}`,
    distanceKm,
    avgSpeedKph: distanceKm > 0 ? 40 : 0,
    maxSpeedKph: distanceKm > 0 ? 80 : 0,
    drivingMinutes: distanceKm > 0 ? 30 : 0,
  }));
}

const status: VehicleStatus = {
  measuredAt: '2026-12-14T11:00:00.000Z',
  engineOn: false,
  odometerKm: 105655.6,
  batteryVoltageV: 12.7,
  tires: { frontLeft: 37, frontRight: 37, rearLeft: 35, rearRight: null },
  tpmsWarnLamp: false,
  tpmsStatus: 'ok',
};

const maintenanceAlerts: MaintenanceAlerts = {
  currentOdometerKm: 105656,
  alerts: [
    {
      type: 'engine_oil',
      intervalKm: 10000,
      warningKm: 1000,
      lastRecord: { id: '0c9684ff-2bca-4eba-a6a4-1de21f287591', performedOn: '2026-01-02', odometerKm: 94600 },
      dueAtKm: 104600,
      remainingKm: -1056,
      status: 'critical',
    },
  ],
};

function sources(overrides: Partial<DashboardOverviewSources> = {}): DashboardOverviewSources {
  return {
    status,
    dailyTrips: dailyTrips([10, 0, 0, 0, 0, 0, 0, 20, 0, 0, 0, 0, 0, 5]),
    lastDrive: null,
    maintenanceAlerts,
    ...overrides,
  };
}

describe('toDashboardOverview', () => {
  it('14일 기록으로 주간 비교를 하고 차트에는 최근 7일만 남긴다', () => {
    const overview = toDashboardOverview(sources(), RECOMMENDED_TIRE_PSI);

    expect(overview.dailyTrips.map((trip) => trip.date)).toEqual([
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
    ]);
    expect(overview.weeklySummary.avgDistanceKm).toBeCloseTo(25 / 7);
    expect(overview.weeklySummary.distanceChangePct).toBeCloseTo(150);
  });

  it('마지막 날에 주행시간이 있을 때만 오늘 주행으로 본다', () => {
    expect(toDashboardOverview(sources(), RECOMMENDED_TIRE_PSI).todayDrive?.date).toBe('2026-12-14');
    expect(
      toDashboardOverview(sources({ dailyTrips: dailyTrips([10, 0]) }), RECOMMENDED_TIRE_PSI).todayDrive
    ).toBeNull();
  });

  it('차량 상태가 없으면 주행거리, 시동, 배터리는 비우고 타이어는 미수신으로 채운다', () => {
    const overview = toDashboardOverview(sources({ status: null }), RECOMMENDED_TIRE_PSI);

    expect(overview.odometerKm).toBeNull();
    expect(overview.engineOn).toBeNull();
    expect(overview.battery).toBeNull();
    expect(overview.tireReadings.map((tire) => tire.pressurePsi)).toEqual([null, null, null, null]);
  });

  it('차량 상태와 정비 알림을 화면용 값으로 바꾸고 마지막 주행은 그대로 넘긴다', () => {
    const lastDrive = {
      startedAt: '2026-12-04T11:10:00.000Z',
      endedAt: '2026-12-04T12:09:00.000Z',
      distanceKm: 78.2,
      maxSpeedKph: 147,
      avgSpeedKph: 82.4,
      durationMinutes: 59,
    };
    const overview = toDashboardOverview(sources({ lastDrive }), RECOMMENDED_TIRE_PSI);

    expect(overview.odometerKm).toBe(105655.6);
    expect(overview.engineOn).toBe(false);
    expect(overview.battery?.status).toBe('normal');
    expect(overview.tireReadings.map((tire) => tire.status)).toEqual(['normal', 'normal', 'normal', null]);
    expect(overview.maintenanceAlerts.map((alert) => alert.status)).toEqual(['critical']);
    expect(overview.lastDrive).toBe(lastDrive);
  });
});
