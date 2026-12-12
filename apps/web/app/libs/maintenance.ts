import type {
  CreateMaintenanceRecordInput,
  MaintenanceAlerts,
  MaintenanceRecordView,
  MaintenanceType,
  UpdateMaintenanceRecordInput,
  UpdateMaintenanceScheduleInput,
} from '@car-can-collector/trpc';
import { formatMonthDay } from '@/libs/datetime';
import type { MaintenanceAlert } from '@/types/dashboard';

type CollectorMaintenanceAlert = MaintenanceAlerts['alerts'][number];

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
