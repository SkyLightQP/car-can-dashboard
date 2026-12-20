import type {
  CreateMaintenanceRecordInput,
  MaintenanceAlerts,
  MaintenanceRecordView,
  MaintenanceScheduleView,
  MaintenanceType,
  UpdateMaintenanceRecordInput,
  UpdateMaintenanceScheduleInput,
} from '@car-can-collector/trpc';
import { formatMonthDay, isIsoDate } from './datetime';
import { compareByStatus } from './status';
import type { MaintenanceAlert, StatusLevel } from './types/dashboard';

type CollectorMaintenanceAlert = MaintenanceAlerts['alerts'][number];

interface MaintenanceAlertChip {
  color: 'danger' | 'warning' | 'default';
  label: string;
}

export interface MaintenanceRecordDraft {
  type: MaintenanceType | null;
  item: string;
  performedOn: string;
  odometerKm: number;
  costKrw: number;
  note: string;
}

export const ALERT_PREVIEW_COUNT = 3;

export const NO_MAINTENANCE_ALERTS_MESSAGE = '활성화된 정비 알림이 없습니다.';

export type MaintenanceIntent =
  | { intent: 'createRecord'; record: CreateMaintenanceRecordInput }
  | { intent: 'updateRecord'; record: UpdateMaintenanceRecordInput }
  | { intent: 'deleteRecord'; id: string }
  | { intent: 'updateSchedule'; schedule: UpdateMaintenanceScheduleInput };

export type MaintenanceActionResult = { ok: true } | { ok: false; error: string };

export const maintenanceTypeLabels: Record<MaintenanceType, string> = {
  engine_oil: '엔진오일 교환',
  brake_pad: '브레이크 패드 점검',
  brake_fluid: '브레이크 오일 교환',
  other: '기타',
};

export const maintenanceTypes = Object.keys(maintenanceTypeLabels) as MaintenanceType[];

export function formatKm(km: number): string {
  return `${km.toLocaleString('ko-KR')}km`;
}

export function describeRecordDetails(record: MaintenanceRecordView): string {
  const typeLabel = maintenanceTypeLabels[record.type];
  const parts = [
    record.type !== 'other' && typeLabel !== record.item ? typeLabel : null,
    record.odometerKm > 0 ? formatKm(record.odometerKm) : null,
    record.costKrw > 0 ? `${record.costKrw.toLocaleString('ko-KR')}원` : null,
    record.note.trim() || null,
  ];
  return parts.filter((part) => part !== null).join(' · ');
}

export function groupRecordsByYear(records: MaintenanceRecordView[]) {
  const groups: { year: string; records: MaintenanceRecordView[] }[] = [];
  for (const record of records) {
    const year = record.performedOn.slice(0, 4);
    const last = groups.at(-1);
    if (last?.year === year) last.records.push(record);
    else groups.push({ year, records: [record] });
  }
  return groups;
}

function typeOrder(type: MaintenanceType): number {
  return maintenanceTypes.indexOf(type);
}

export function sortByMaintenanceType<T extends { type: MaintenanceType }>(items: T[]): T[] {
  return [...items].sort((a, b) => typeOrder(a.type) - typeOrder(b.type));
}

function describeDue(alert: CollectorMaintenanceAlert): string {
  if (!alert.lastRecord) return '정비 이력 없음';
  if (alert.remainingKm === null) return '주행거리 미수신';
  if (alert.remainingKm < 0) return `${formatKm(Math.abs(alert.remainingKm))} 초과`;
  return `${formatKm(alert.remainingKm)} 남음`;
}

function describeLastService(alert: CollectorMaintenanceAlert): string {
  if (!alert.lastRecord) return `주기 ${formatKm(alert.intervalKm)}`;
  const nextDue = alert.dueAtKm === null ? null : `다음 ${formatKm(alert.dueAtKm)}`;
  return [formatMonthDay(alert.lastRecord.performedOn), `${formatKm(alert.lastRecord.odometerKm)}에 정비`, nextDue]
    .filter((part) => part !== null)
    .join(' · ');
}

function usedShareOfInterval(alert: CollectorMaintenanceAlert): number | null {
  if (!alert.lastRecord || alert.remainingKm === null) return null;
  return Math.min(Math.max(1 - alert.remainingKm / alert.intervalKm, 0), 1);
}

export function toMaintenanceAlerts({ alerts }: MaintenanceAlerts): MaintenanceAlert[] {
  return sortByMaintenanceType(alerts).map((alert) => ({
    id: alert.type,
    item: maintenanceTypeLabels[alert.type],
    dueDescription: describeDue(alert),
    lastServiceDescription: describeLastService(alert),
    usedShare: usedShareOfInterval(alert),
    status: alert.status,
  }));
}

export function hasCriticalMaintenance({ alerts }: MaintenanceAlerts): boolean {
  return alerts.some((alert) => alert.status === 'critical');
}

export function mostUrgentAlerts(alerts: MaintenanceAlert[], limit: number): MaintenanceAlert[] {
  return [...alerts].sort(compareByStatus).slice(0, limit);
}

export function urgentAlertOf(alerts: MaintenanceAlert[]): MaintenanceAlert | null {
  return (
    [...alerts].sort(compareByStatus).find((alert) => alert.status === 'critical' || alert.status === 'warning') ?? null
  );
}

const alertChipByStatus: Record<StatusLevel, MaintenanceAlertChip> = {
  critical: { color: 'danger', label: '점검 필요' },
  warning: { color: 'warning', label: '임박' },
  normal: { color: 'default', label: '정상' },
};

const unknownAlertChip: MaintenanceAlertChip = { color: 'default', label: '미수신' };

export function maintenanceAlertChip(status: StatusLevel | null): MaintenanceAlertChip {
  return status ? alertChipByStatus[status] : unknownAlertChip;
}

function defaultItemFor(type: MaintenanceType): string {
  return type === 'other' ? '' : maintenanceTypeLabels[type];
}

export function withRecordType(draft: MaintenanceRecordDraft, type: MaintenanceType): MaintenanceRecordDraft {
  return { ...draft, type, item: draft.item.trim() ? draft.item : defaultItemFor(type) };
}

export function checkMaintenanceRecordDraft(draft: MaintenanceRecordDraft): {
  invalid: { type: boolean; item: boolean; performedOn: boolean; odometerKm: boolean };
  fields: CreateMaintenanceRecordInput | null;
} {
  const invalid = {
    type: !draft.type,
    item: !draft.item.trim(),
    performedOn: !isIsoDate(draft.performedOn.trim()),
    odometerKm: Number.isNaN(draft.odometerKm),
  };
  if (!draft.type || invalid.item || invalid.performedOn || invalid.odometerKm) {
    return { invalid, fields: null };
  }

  return {
    invalid,
    fields: {
      type: draft.type,
      item: draft.item.trim(),
      performedOn: draft.performedOn.trim(),
      odometerKm: draft.odometerKm,
      costKrw: Number.isNaN(draft.costKrw) ? 0 : draft.costKrw,
      note: draft.note.trim(),
    },
  };
}

export function checkMaintenanceScheduleDraft(
  draft: MaintenanceScheduleView,
  saved: MaintenanceScheduleView
): { invalid: { intervalKm: boolean; warningKm: boolean }; changed: boolean } {
  return {
    invalid: {
      intervalKm: Number.isNaN(draft.intervalKm) || draft.intervalKm < 1,
      warningKm: Number.isNaN(draft.warningKm) || draft.warningKm < 0 || draft.warningKm > draft.intervalKm,
    },
    changed:
      draft.intervalKm !== saved.intervalKm || draft.warningKm !== saved.warningKm || draft.enabled !== saved.enabled,
  };
}
