import { Button, Card, Chip } from '@heroui/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { MaintenanceRecordModal } from '@/components/MaintenanceRecordModal';
import { TirePressureDiagram } from '@/components/TirePressureDiagram';
import { formatKstShortDateTime } from '@/libs/datetime';
import { statusChipColor, statusLabel } from '@/libs/status';
import { formatDrivingMinutes } from '@/libs/trip-stats';
import { cn } from '@/libs/utils';
import type { BatteryReading, DailyTrip, MaintenanceAlert, TireReading } from '@/types/dashboard';

interface VehicleSummaryCardProps {
  odometerKm: number | null;
  measuredAt: string | null;
  engineOn: boolean | null;
  tireReadings: TireReading[];
  battery: BatteryReading | null;
  urgentAlert: MaintenanceAlert | null;
  todayDrive: DailyTrip | null;
  lastDriveDate: string | null;
}

function engineStateText(engineOn: boolean | null): string {
  if (engineOn === null) return '-';
  return engineOn ? '켜짐' : '꺼짐';
}

function StatusRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 lg:py-3">
      <dt className="shrink-0 text-[var(--muted)]">{term}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
}

export function VehicleSummaryCard({
  odometerKm,
  measuredAt,
  engineOn,
  tireReadings,
  battery,
  urgentAlert,
  todayDrive,
  lastDriveDate,
}: VehicleSummaryCardProps) {
  const roundedOdometerKm = odometerKm === null ? null : Math.round(odometerKm);

  return (
    <Card
      aria-label="차량 요약"
      className="gap-[18px] p-5 lg:flex-row lg:flex-wrap lg:items-stretch lg:gap-8 lg:p-7"
      role="region"
    >
      <div className="contents lg:flex lg:flex-[1_1_280px] lg:flex-col lg:justify-between lg:gap-6">
        <div className="flex flex-col gap-0.5 lg:gap-1">
          <span className="text-xs tracking-[0.08em] text-[var(--muted)]">총 주행거리</span>
          <div className="flex items-baseline gap-1.5 lg:gap-2">
            <span className="text-[44px] leading-[1.05] font-semibold tracking-[-0.04em] tabular-nums lg:text-[60px]">
              {roundedOdometerKm === null ? '-' : roundedOdometerKm.toLocaleString('ko-KR')}
            </span>
            <span className="text-base text-[var(--muted)] lg:text-lg">km</span>
          </div>
          <span className="text-xs text-[var(--muted)] tabular-nums lg:text-[13px]">
            {measuredAt ? `${formatKstShortDateTime(measuredAt)} 수신` : '수신 기록 없음'}
          </span>
        </div>
        <div className="order-last grid grid-cols-2 gap-2 lg:order-none lg:flex lg:flex-wrap">
          <Link
            className="button button--primary h-12 w-full px-[18px] lg:h-11 lg:w-fit"
            to={lastDriveDate ? `/trips?replay=${lastDriveDate}` : '/trips'}
          >
            마지막 주행 재생
          </Link>
          <MaintenanceRecordModal
            defaultOdometerKm={roundedOdometerKm}
            trigger={
              <Button className="h-12 w-full px-[18px] lg:h-11 lg:w-fit" variant="tertiary">
                정비 기록 추가
              </Button>
            }
          />
        </div>
      </div>

      <div className="lg:flex-[1_1_320px] lg:self-center">
        <TirePressureDiagram readings={tireReadings} />
      </div>

      <dl className="flex flex-col divide-y divide-[var(--separator)] max-lg:border-t max-lg:border-[var(--separator)] lg:flex-[1_1_220px]">
        <StatusRow term="시동">{engineStateText(engineOn)}</StatusRow>
        <StatusRow term="배터리">
          {battery ? (
            <span className="inline-flex items-center gap-1.5">
              {battery.voltage.toFixed(1)} V
              <Chip color={statusChipColor(battery.status)} size="sm" variant="soft">
                <Chip.Label>{statusLabel(battery.status)}</Chip.Label>
              </Chip>
            </span>
          ) : (
            '미수신'
          )}
        </StatusRow>
        <StatusRow term="정비">
          {urgentAlert ? (
            <span
              className={cn(urgentAlert.status === 'critical' ? 'text-[var(--danger)]' : 'text-[var(--warning)]')}
            >{`${urgentAlert.item} ${urgentAlert.dueDescription}`}</span>
          ) : (
            '정상'
          )}
        </StatusRow>
        <StatusRow term="오늘 주행">
          {todayDrive
            ? `${todayDrive.distanceKm.toFixed(1)} km · ${formatDrivingMinutes(todayDrive.drivingMinutes)}`
            : '기록 없음'}
        </StatusRow>
      </dl>
    </Card>
  );
}
