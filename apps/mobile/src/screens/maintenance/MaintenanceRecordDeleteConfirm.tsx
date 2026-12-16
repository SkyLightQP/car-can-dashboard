import type { MaintenanceRecordView } from '@car-can-collector/trpc';
import { Button, Dialog } from 'heroui-native';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { withUniwind } from 'uniwind';

import type { IconProps } from '@/components/Icons';
import { type MaintenanceIntentMutation, maintenanceErrorMessage } from '@/screens/maintenance/maintenance-actions';

const UniwindSvg = withUniwind(Svg);

function DangerIcon(props: IconProps) {
  return (
    <UniwindSvg aria-hidden fill="none" viewBox="0 0 16 16" {...props}>
      <Path
        clipRule="evenodd"
        d="M8 13.5a5.5 5.5 0 1 0 0-11a5.5 5.5 0 0 0 0 11M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14m1-4.5a1 1 0 1 1-2 0a1 1 0 0 1 2 0M8.75 5a.75.75 0 0 0-1.5 0v2.5a.75.75 0 0 0 1.5 0z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </UniwindSvg>
  );
}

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
            {maintenanceErrorMessage(deleteRecord.error)}
          </Text>
        ) : null}
      </View>
      <View className="mt-5 flex-row justify-end gap-2">
        <Button onPress={onDone} variant="tertiary">
          <Button.Label className="text-foreground">취소</Button.Label>
        </Button>
        <Button onPress={handleDelete} variant="danger">
          삭제
        </Button>
      </View>
    </>
  );
}
