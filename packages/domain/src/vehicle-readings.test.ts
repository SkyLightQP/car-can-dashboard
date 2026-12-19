import type { VehicleStatus } from '@car-can-collector/trpc';
import { describe, expect, it } from 'vitest';

import type { TireReading } from './types/dashboard';
import {
  averageBatteryVoltage,
  BATTERY_GAUGE_LOW_ZONE_PERCENT,
  BATTERY_GAUGE_NORMAL_ZONE_PERCENT,
  batteryGaugePercent,
  batteryNote,
  formatPsiDeviation,
  tireDeviationOf,
  toBatteryReading,
} from './vehicle-readings';

function vehicleStatus(batteryVoltageV: number | null, engineOn: boolean): VehicleStatus {
  return {
    measuredAt: '2026-12-16T03:00:00Z',
    engineOn,
    odometerKm: 48213,
    batteryVoltageV,
    tires: { frontLeft: 35, frontRight: 35, rearLeft: 35, rearRight: 35 },
    tpmsWarnLamp: false,
    tpmsStatus: 'ok',
  };
}

function tire(pressurePsi: number | null, recommendedPsi = 35): TireReading {
  return { position: 'frontLeft', label: '앞 왼쪽', pressurePsi, recommendedPsi, status: null };
}

describe('toBatteryReading 상태 판정', () => {
  it('시동이 꺼져 있으면 12.2V 미만은 점검 필요, 12.4V 미만은 주의다', () => {
    expect(toBatteryReading(vehicleStatus(12.19, false))?.status).toBe('critical');
    expect(toBatteryReading(vehicleStatus(12.2, false))?.status).toBe('warning');
    expect(toBatteryReading(vehicleStatus(12.39, false))?.status).toBe('warning');
    expect(toBatteryReading(vehicleStatus(12.4, false))?.status).toBe('normal');
  });

  it('시동이 켜져 있으면 12.6V 이상 15V 이하만 정상이다', () => {
    expect(toBatteryReading(vehicleStatus(12.59, true))?.status).toBe('warning');
    expect(toBatteryReading(vehicleStatus(12.6, true))?.status).toBe('normal');
    expect(toBatteryReading(vehicleStatus(15, true))?.status).toBe('normal');
    expect(toBatteryReading(vehicleStatus(15.01, true))?.status).toBe('warning');
  });

  it('전압을 받지 못했으면 null 이다', () => {
    expect(toBatteryReading(vehicleStatus(null, false))).toBeNull();
    expect(toBatteryReading(null)).toBeNull();
  });
});

describe('batteryGaugePercent', () => {
  it('11.5V 는 0%, 14.8V 는 100% 이고 그 사이는 비례한다', () => {
    expect(batteryGaugePercent(11.5)).toBe(0);
    expect(batteryGaugePercent(14.8)).toBe(100);
    expect(batteryGaugePercent(13.15)).toBeCloseTo(50, 10);
  });

  it('눈금 범위를 벗어난 전압은 양 끝에 고정한다', () => {
    expect(batteryGaugePercent(10)).toBe(0);
    expect(batteryGaugePercent(16)).toBe(100);
  });

  it('점검 구간은 12.2V 까지, 정상 구간은 13.2V 까지 차지한다', () => {
    expect(BATTERY_GAUGE_LOW_ZONE_PERCENT).toBeCloseTo((0.7 / 3.3) * 100, 10);
    expect(BATTERY_GAUGE_NORMAL_ZONE_PERCENT).toBeCloseTo((1 / 3.3) * 100, 10);
  });
});

describe('batteryNote', () => {
  it('미수신, 시동 켜짐, 시동 꺼짐마다 다른 안내를 고른다', () => {
    const resting = toBatteryReading(vehicleStatus(12.5, false));
    const charging = toBatteryReading(vehicleStatus(14, true));

    expect(new Set([batteryNote(null), batteryNote(resting), batteryNote(charging)]).size).toBe(3);
  });
});

describe('averageBatteryVoltage', () => {
  it('받은 전압만 평균 낸다', () => {
    const history = [
      { label: '12/14', voltage: 12.4 },
      { label: '12/15', voltage: null },
      { label: '12/16', voltage: 12.6 },
    ];

    expect(averageBatteryVoltage(history)).toBeCloseTo(12.5, 10);
  });

  it('받은 전압이 하나도 없으면 null 이다', () => {
    expect(averageBatteryVoltage([{ label: '12/16', voltage: null }])).toBeNull();
    expect(averageBatteryVoltage([])).toBeNull();
  });
});

describe('tireDeviationOf', () => {
  it('권장 공기압과의 차이를 편차로 쓰고 1psi 당 10% 씩 마커를 옮긴다', () => {
    expect(tireDeviationOf(tire(36.5))).toEqual({ deviationPsi: 1.5, markerPercent: 65 });
    expect(tireDeviationOf(tire(33))).toEqual({ deviationPsi: -2, markerPercent: 30 });
  });

  it('편차가 없으면 마커는 가운데에 있다', () => {
    expect(tireDeviationOf(tire(35))?.markerPercent).toBe(50);
  });

  it('마커는 0% 와 100% 를 벗어나지 않는다', () => {
    expect(tireDeviationOf(tire(30))?.markerPercent).toBe(0);
    expect(tireDeviationOf(tire(28))?.markerPercent).toBe(0);
    expect(tireDeviationOf(tire(40))?.markerPercent).toBe(100);
    expect(tireDeviationOf(tire(42))?.markerPercent).toBe(100);
  });

  it('센서 값을 받지 못했으면 null 이다', () => {
    expect(tireDeviationOf(tire(null))).toBeNull();
  });
});

describe('formatPsiDeviation', () => {
  it('양수에만 + 부호를 붙이고 소수 한 자리로 표시한다', () => {
    expect(formatPsiDeviation(1.5)).toBe('+1.5');
    expect(formatPsiDeviation(0)).toBe('0.0');
    expect(formatPsiDeviation(-2)).toBe('-2.0');
  });
});
