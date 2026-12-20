import type { MaintenanceRecordView } from '@car-can-collector/trpc';
import { Button, Dialog } from 'heroui-native';
import { Text, View } from 'react-native';

import { toCollectorErrorMessage } from '@/api/collector-error';
import { DangerIcon } from '@/components/icons/DangerIcon';
import { PendingButton } from '@/components/PendingButton';
import type { MaintenanceIntentMutation } from '@/screens/maintenance/maintenance-actions';

interface MaintenanceRecordDeleteConfirmProps {
  record: MaintenanceRecordView;
  deleteRecord: MaintenanceIntentMutation;
  onDone: () => void;
}

export function MaintenanceRecordDeleteConfirm({ record, deleteRecord, onDone }: MaintenanceRecordDeleteConfirmProps) {
  const handleDelete = () => {
    if (deleteRecord.isPending) return;
    deleteRecord.mutate({ intent: 'deleteRecord', id: record.id }, { onSuccess: onDone });
  };

  return (
    <>
      <View className="flex-col gap-3">
        <View className="size-10 items-center justify-center rounded-3xl bg-danger-soft">
          <DangerIcon className="size-5" colorClassName="accent-[var(--danger-soft-foreground)]" />
        </View>
        <Dialog.Title className="text-base leading-6 font-medium text-foreground">정비 기록을 삭제할까요?</Dialog.Title>
      </View>
      <View className="mt-2 py-[3px]">
        <Text className="text-sm font-normal text-[var(--muted)]">
          {`${record.performedOn} · ${record.item} 기록을 삭제합니다. 삭제하면 정비 알림도 다시 계산됩니다.`}
        </Text>
        {deleteRecord.isError ? (
          <Text accessibilityLiveRegion="polite" className="mt-2 text-sm font-normal text-[var(--danger)]" role="alert">
            {toCollectorErrorMessage(deleteRecord.error)}
          </Text>
        ) : null}
      </View>
      <View className="mt-5 flex-row justify-end gap-2">
        <Button onPress={onDone} variant="tertiary">
          취소
        </Button>
        <PendingButton isPending={deleteRecord.isPending} onPress={handleDelete} variant="danger">
          삭제
        </PendingButton>
      </View>
    </>
  );
}
