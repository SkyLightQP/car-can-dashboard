import { groupRecordsByYear } from '@car-can-collector/domain/maintenance';
import type { MaintenanceRecordView } from '@car-can-collector/trpc';
import { Card } from 'heroui-native';
import { Text, View } from 'react-native';

import { MaintenanceRecordRow } from '@/screens/maintenance/MaintenanceRecordRow';

interface MaintenanceRecordListProps {
  records: MaintenanceRecordView[];
  defaultOdometerKm: number | null;
}

export function MaintenanceRecordList({ records, defaultOdometerKm }: MaintenanceRecordListProps) {
  return (
    <Card className="gap-0 rounded-2xl px-0 py-1">
      <View className="flex-row items-baseline gap-2 px-4 pt-3 pb-1">
        <Text accessibilityRole="header" className="text-[15px] leading-normal font-semibold text-foreground">
          정비 이력
        </Text>
        {records.length > 0 ? (
          <Text className="text-xs font-normal text-[var(--muted)] tabular-nums">{`${records.length}건`}</Text>
        ) : null}
      </View>
      {records.length === 0 ? (
        <Text className="px-4 pt-2 pb-4 text-sm font-normal text-[var(--muted)]">
          아직 등록된 정비 이력이 없습니다.
        </Text>
      ) : (
        groupRecordsByYear(records).map(({ year, records: yearRecords }) => (
          <View accessibilityLabel={`${year}년 정비 이력`} className="flex-col" key={year}>
            <Text
              accessibilityRole="header"
              className="px-4 pt-3 pb-1 text-xs font-normal tracking-[0.96px] text-[var(--muted)] tabular-nums"
            >
              {`${year}년`}
            </Text>
            {yearRecords.map((record) => (
              <View className="border-t border-[var(--separator)]" key={record.id}>
                <MaintenanceRecordRow defaultOdometerKm={defaultOdometerKm} record={record} />
              </View>
            ))}
          </View>
        ))
      )}
    </Card>
  );
}
