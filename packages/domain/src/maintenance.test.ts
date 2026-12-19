import type { MaintenanceAlerts, MaintenanceScheduleView } from '@car-can-collector/trpc';
import { describe, expect, it } from 'vitest';

import {
  checkMaintenanceRecordDraft,
  checkMaintenanceScheduleDraft,
  hasCriticalMaintenance,
  maintenanceAlertChip,
  type MaintenanceRecordDraft,
  maintenanceTypeLabels,
  mostUrgentAlerts,
  urgentAlertOf,
  withRecordType,
} from './maintenance';
import type { MaintenanceAlert, StatusLevel } from './types/dashboard';

function alert(id: string, status: StatusLevel | null): MaintenanceAlert {
  return { id, item: id, dueDescription: '', lastServiceDescription: '', usedShare: null, status };
}

function collectorAlerts(statuses: (StatusLevel | null)[]): MaintenanceAlerts {
  return {
    currentOdometerKm: 48213,
    alerts: statuses.map((status) => ({
      type: 'engine_oil',
      intervalKm: 10000,
      warningKm: 1000,
      lastRecord: null,
      dueAtKm: null,
      remainingKm: null,
      status,
    })),
  };
}

function recordDraft(overrides: Partial<MaintenanceRecordDraft> = {}): MaintenanceRecordDraft {
  return {
    type: 'engine_oil',
    item: '엔진오일 교환',
    performedOn: '2026-12-16',
    odometerKm: 48213,
    costKrw: 92000,
    note: '',
    ...overrides,
  };
}

function schedule(overrides: Partial<MaintenanceScheduleView> = {}): MaintenanceScheduleView {
  return { type: 'engine_oil', intervalKm: 10000, warningKm: 1000, enabled: true, ...overrides };
}

describe('urgentAlertOf', () => {
  it('목록 순서와 관계없이 점검 필요를 주의보다 먼저 고른다', () => {
    const alerts = [alert('a', 'normal'), alert('b', 'warning'), alert('c', 'critical')];

    expect(urgentAlertOf(alerts)?.id).toBe('c');
  });

  it('점검 필요가 없으면 첫 번째 주의 알림을 고른다', () => {
    const alerts = [alert('a', null), alert('b', 'warning'), alert('c', 'warning')];

    expect(urgentAlertOf(alerts)?.id).toBe('b');
  });

  it('정상이거나 미수신인 알림만 있으면 null 이다', () => {
    expect(urgentAlertOf([alert('a', 'normal'), alert('b', null)])).toBeNull();
    expect(urgentAlertOf([])).toBeNull();
  });

  it('받은 목록의 순서를 바꾸지 않는다', () => {
    const alerts = [alert('a', 'normal'), alert('b', 'critical')];

    urgentAlertOf(alerts);

    expect(alerts.map(({ id }) => id)).toEqual(['a', 'b']);
  });
});

describe('mostUrgentAlerts', () => {
  it('점검 필요, 주의, 정상, 미수신 순으로 정렬해 개수만큼 자른다', () => {
    const alerts = [alert('a', null), alert('b', 'normal'), alert('c', 'warning'), alert('d', 'critical')];

    expect(mostUrgentAlerts(alerts, 3).map(({ id }) => id)).toEqual(['d', 'c', 'b']);
  });

  it('같은 상태끼리는 원래 순서를 유지한다', () => {
    const alerts = [alert('a', 'warning'), alert('b', 'critical'), alert('c', 'warning')];

    expect(mostUrgentAlerts(alerts, 3).map(({ id }) => id)).toEqual(['b', 'a', 'c']);
  });

  it('받은 목록의 순서를 바꾸지 않는다', () => {
    const alerts = [alert('a', 'normal'), alert('b', 'critical')];

    mostUrgentAlerts(alerts, 2);

    expect(alerts.map(({ id }) => id)).toEqual(['a', 'b']);
  });
});

describe('hasCriticalMaintenance', () => {
  it('점검 필요 알림이 하나라도 있을 때만 참이다', () => {
    expect(hasCriticalMaintenance(collectorAlerts(['normal', 'critical']))).toBe(true);
    expect(hasCriticalMaintenance(collectorAlerts(['warning', null, 'normal']))).toBe(false);
    expect(hasCriticalMaintenance(collectorAlerts([]))).toBe(false);
  });
});

describe('maintenanceAlertChip', () => {
  it('점검 필요는 danger, 주의는 warning, 정상과 미수신은 default 색이다', () => {
    expect(maintenanceAlertChip('critical').color).toBe('danger');
    expect(maintenanceAlertChip('warning').color).toBe('warning');
    expect(maintenanceAlertChip('normal').color).toBe('default');
    expect(maintenanceAlertChip(null).color).toBe('default');
  });
});

describe('withRecordType', () => {
  it('정비 항목이 비어 있으면 고른 정비 종류 이름으로 채운다', () => {
    expect(withRecordType(recordDraft({ type: null, item: '' }), 'brake_pad')).toEqual(
      recordDraft({ type: 'brake_pad', item: maintenanceTypeLabels.brake_pad })
    );
    expect(withRecordType(recordDraft({ item: '   ' }), 'brake_fluid').item).toBe(maintenanceTypeLabels.brake_fluid);
  });

  it('이미 입력한 정비 항목은 그대로 둔다', () => {
    expect(withRecordType(recordDraft({ item: '와이퍼 교체' }), 'brake_pad').item).toBe('와이퍼 교체');
  });

  it('기타를 고르면 빈 항목을 채우지 않는다', () => {
    expect(withRecordType(recordDraft({ item: '' }), 'other').item).toBe('');
  });
});

describe('checkMaintenanceRecordDraft', () => {
  it('올바른 입력은 앞뒤 공백을 지운 전송값을 돌려준다', () => {
    const result = checkMaintenanceRecordDraft(
      recordDraft({ item: '  엔진오일 교환 ', performedOn: ' 2026-12-16 ', note: ' 정비소 A ' })
    );

    expect(result.invalid).toEqual({ type: false, item: false, performedOn: false, odometerKm: false });
    expect(result.fields).toEqual({
      type: 'engine_oil',
      item: '엔진오일 교환',
      performedOn: '2026-12-16',
      odometerKm: 48213,
      costKrw: 92000,
      note: '정비소 A',
    });
  });

  it('비용을 비워 두면 0원으로 보낸다', () => {
    expect(checkMaintenanceRecordDraft(recordDraft({ costKrw: NaN })).fields?.costKrw).toBe(0);
  });

  it('주행거리 0km 는 올바른 값이다', () => {
    const result = checkMaintenanceRecordDraft(recordDraft({ odometerKm: 0 }));

    expect(result.invalid.odometerKm).toBe(false);
    expect(result.fields?.odometerKm).toBe(0);
  });

  it('정비 종류, 항목, 일자, 주행거리 중 하나라도 비면 전송값이 없다', () => {
    expect(checkMaintenanceRecordDraft(recordDraft({ type: null })).fields).toBeNull();
    expect(checkMaintenanceRecordDraft(recordDraft({ item: '  ' })).fields).toBeNull();
    expect(checkMaintenanceRecordDraft(recordDraft({ performedOn: '' })).fields).toBeNull();
    expect(checkMaintenanceRecordDraft(recordDraft({ odometerKm: NaN })).fields).toBeNull();
  });

  it('정비 일자가 연도-월-일 형식의 실제 날짜가 아니면 잘못된 것으로 표시하고 전송값이 없다', () => {
    for (const performedOn of ['2026.12.20', '20261220', '2026-2-3', '2026-02-30']) {
      const result = checkMaintenanceRecordDraft(recordDraft({ performedOn }));

      expect(result.invalid.performedOn).toBe(true);
      expect(result.fields).toBeNull();
    }
  });

  it('비어 있는 항목만 잘못된 것으로 표시한다', () => {
    const result = checkMaintenanceRecordDraft(recordDraft({ type: null, performedOn: '  ', odometerKm: NaN }));

    expect(result.invalid).toEqual({ type: true, item: false, performedOn: true, odometerKm: true });
  });
});

describe('checkMaintenanceScheduleDraft', () => {
  it('정비 주기는 1km 이상이어야 한다', () => {
    const intervalInvalid = (intervalKm: number) =>
      checkMaintenanceScheduleDraft(schedule({ intervalKm, warningKm: 0 }), schedule()).invalid.intervalKm;

    expect(intervalInvalid(1)).toBe(false);
    expect(intervalInvalid(0)).toBe(true);
    expect(intervalInvalid(NaN)).toBe(true);
  });

  it('임박 구간은 0 이상, 정비 주기 이하여야 한다', () => {
    const warningInvalid = (warningKm: number) =>
      checkMaintenanceScheduleDraft(schedule({ intervalKm: 5000, warningKm }), schedule()).invalid.warningKm;

    expect(warningInvalid(0)).toBe(false);
    expect(warningInvalid(5000)).toBe(false);
    expect(warningInvalid(-1)).toBe(true);
    expect(warningInvalid(5001)).toBe(true);
    expect(warningInvalid(NaN)).toBe(true);
  });

  it('저장된 값과 다를 때만 변경으로 본다', () => {
    expect(checkMaintenanceScheduleDraft(schedule(), schedule()).changed).toBe(false);
    expect(checkMaintenanceScheduleDraft(schedule({ enabled: false }), schedule()).changed).toBe(true);
    expect(checkMaintenanceScheduleDraft(schedule({ intervalKm: 9000 }), schedule()).changed).toBe(true);
    expect(checkMaintenanceScheduleDraft(schedule({ warningKm: NaN }), schedule()).changed).toBe(true);
  });
});
