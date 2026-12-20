import { formatMonthDay } from '@car-can-collector/domain/datetime';
import { describeRecordDetails } from '@car-can-collector/domain/maintenance';
import type { MaintenanceRecordView } from '@car-can-collector/trpc';
import { Button } from 'heroui-native';
import { Text, View } from 'react-native';

import { PencilIcon } from '@/components/icons/PencilIcon';
import { MaintenanceRecordDeleteDialog } from '@/screens/maintenance/MaintenanceRecordDeleteDialog';
import { MaintenanceRecordModal } from '@/screens/maintenance/MaintenanceRecordModal';

interface MaintenanceRecordRowProps {
  record: MaintenanceRecordView;
  defaultOdometerKm: number | null;
}

export function MaintenanceRecordRow({ record, defaultOdometerKm }: MaintenanceRecordRowProps) {
  const details = describeRecordDetails(record);

  return (
    <View className="min-h-[60px] flex-row items-center gap-3 py-1.5 pr-1 pl-4">
      <Text className="w-14 shrink-0 text-xs font-normal text-[var(--muted)] tabular-nums" numberOfLines={1}>
        {formatMonthDay(record.performedOn)}
      </Text>
      <View className="min-w-0 flex-1 flex-col">
        <Text className="text-sm leading-normal font-medium text-foreground" numberOfLines={1}>
          {record.item}
        </Text>
        {details ? (
          <Text className="text-xs font-normal text-[var(--muted)] tabular-nums" numberOfLines={1}>
            {details}
          </Text>
        ) : null}
      </View>
      <View className="shrink-0 flex-row items-center">
        <MaintenanceRecordModal
          defaultOdometerKm={defaultOdometerKm}
          record={record}
          trigger={
            <Button accessibilityLabel={`${record.item} 수정`} className="size-11" isIconOnly variant="ghost">
              <PencilIcon className="size-4" colorClassName="accent-[var(--muted)]" />
            </Button>
          }
        />
        <MaintenanceRecordDeleteDialog record={record} />
      </View>
    </View>
  );
}
