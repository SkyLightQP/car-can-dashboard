import { statusChipColor, statusLabel } from '@car-can-collector/domain/status';
import type { BatteryReading, MaintenanceAlert, TireReading } from '@car-can-collector/domain/types/dashboard';
import { engineStateText } from '@car-can-collector/domain/vehicle-readings';
import { type Href, Link } from 'expo-router';
import { Button, Card, Chip, cn } from 'heroui-native';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { MaintenanceRecordModal } from '@/screens/maintenance/MaintenanceRecordModal';
import { TirePressureDiagram } from '@/screens/overview/TirePressureDiagram';

interface VehicleSummaryCardProps {
  odometerKm: number | null;
  engineOn: boolean | null;
  tireReadings: TireReading[];
  battery: BatteryReading | null;
  urgentAlert: MaintenanceAlert | null;
  lastDriveDate: string | null;
}

const statusValueClassName = 'shrink text-right text-sm leading-normal font-medium text-foreground tabular-nums';

function StatusRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-3 border-t border-[var(--separator)] py-2.5">
      <Text className="shrink-0 text-sm leading-normal font-normal text-[var(--muted)]">{term}</Text>
      {children}
    </View>
  );
}

function replayHrefOf(lastDriveDate: string | null): Href {
  return lastDriveDate ? { pathname: '/trips', params: { replay: lastDriveDate } } : '/trips';
}

export function VehicleSummaryCard({
  odometerKm,
  engineOn,
  tireReadings,
  battery,
  urgentAlert,
  lastDriveDate,
}: VehicleSummaryCardProps) {
  const roundedOdometerKm = odometerKm === null ? null : Math.round(odometerKm);

  return (
    <Card accessibilityLabel="차량 요약" className="gap-[18px] rounded-2xl p-5">
      <View className="flex-col gap-0.5">
        <Text className="text-xs font-normal tracking-[0.96px] text-[var(--muted)]">총 주행거리</Text>
        <View className="flex-row items-baseline gap-1.5">
          <Text className="text-[44px] leading-[1.05] font-semibold tracking-[-1.76px] text-foreground tabular-nums">
            {roundedOdometerKm === null ? '-' : roundedOdometerKm.toLocaleString('ko-KR')}
          </Text>
          <Text className="text-base font-normal text-[var(--muted)]">km</Text>
        </View>
      </View>

      <TirePressureDiagram readings={tireReadings} />

      <View className="flex-col">
        <StatusRow term="시동">
          <Text className={statusValueClassName}>{engineStateText(engineOn)}</Text>
        </StatusRow>
        <StatusRow term="배터리">
          {battery ? (
            <View className="shrink flex-row items-center gap-1.5">
              <Text className={statusValueClassName}>{`${battery.voltage.toFixed(1)} V`}</Text>
              <Chip
                className="h-5 self-center rounded-full px-1 py-0"
                color={statusChipColor(battery.status)}
                size="sm"
                variant="soft"
              >
                <Chip.Label className="px-0.5 text-xs leading-5 font-semibold">
                  {statusLabel(battery.status)}
                </Chip.Label>
              </Chip>
            </View>
          ) : (
            <Text className={statusValueClassName}>미수신</Text>
          )}
        </StatusRow>
        <StatusRow term="정비">
          {urgentAlert ? (
            <Text
              className={cn(
                statusValueClassName,
                urgentAlert.status === 'critical' ? 'text-[var(--danger)]' : 'text-[var(--warning)]'
              )}
            >{`${urgentAlert.item} ${urgentAlert.dueDescription}`}</Text>
          ) : (
            <Text className={statusValueClassName}>정상</Text>
          )}
        </StatusRow>
      </View>

      <View className="flex-row gap-2">
        <Link asChild href={replayHrefOf(lastDriveDate)}>
          <Button className="h-12 flex-1 px-[18px]" variant="primary">
            마지막 주행 재생
          </Button>
        </Link>
        <MaintenanceRecordModal
          defaultOdometerKm={roundedOdometerKm}
          trigger={
            <Button className="h-12 flex-1 px-[18px]" variant="tertiary">
              <Button.Label className="text-foreground">정비 기록 추가</Button.Label>
            </Button>
          }
        />
      </View>
    </Card>
  );
}
