import { checkMaintenanceScheduleDraft, maintenanceTypeLabels } from '@car-can-collector/domain/maintenance';
import type { MaintenanceScheduleView } from '@car-can-collector/trpc';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Switch } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { toCollectorErrorMessage } from '@/api/collector-error';
import { useTRPC } from '@/api/collector-query';
import { PendingButton } from '@/components/PendingButton';
import { NumberSettingField } from '@/screens/settings/NumberSettingField';

export function MaintenanceScheduleRow({ schedule }: { schedule: MaintenanceScheduleView }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(schedule);
  const saveSchedule = useMutation(
    trpc.maintenance.schedules.update.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries(trpc.maintenance.pathFilter()),
    })
  );
  const label = maintenanceTypeLabels[schedule.type];
  const { invalid, changed: isChanged } = checkMaintenanceScheduleDraft(draft, schedule);

  const save = () => {
    if (saveSchedule.isPending) return;
    saveSchedule.mutate(draft);
  };

  return (
    <View className="flex-col gap-2.5 px-4 py-3.5">
      <View className="min-h-11 flex-row items-center justify-between gap-3">
        <Text className="text-sm leading-normal font-semibold text-foreground">{label}</Text>
        <Switch
          accessibilityLabel={`${label} 알림`}
          className="h-5 w-10"
          isSelected={draft.enabled}
          onSelectedChange={(enabled) => setDraft((previous) => ({ ...previous, enabled }))}
        >
          <Switch.Thumb className="h-4 w-[22px] shadow-[0_0_5px_0_rgba(0,0,0,0.02),0_2px_10px_0_rgba(0,0,0,0.06),0_0_1px_0_rgba(0,0,0,0.3)]" />
        </Switch>
      </View>
      <View className="flex-row gap-2">
        <NumberSettingField
          errorMessage="1km 이상으로 입력해 주세요."
          isInvalid={invalid.intervalKm}
          label="정비 주기 (km)"
          onChangeValue={(intervalKm) => setDraft((previous) => ({ ...previous, intervalKm }))}
          value={draft.intervalKm}
        />
        <NumberSettingField
          errorMessage="0 이상, 정비 주기 이하로 입력해 주세요."
          isInvalid={invalid.warningKm}
          label="임박 구간 (남은 km)"
          onChangeValue={(warningKm) => setDraft((previous) => ({ ...previous, warningKm }))}
          value={draft.warningKm}
        />
      </View>
      {isChanged ? (
        <View className="flex-row justify-end">
          <PendingButton
            className="min-h-11 px-4"
            isDisabled={invalid.intervalKm || invalid.warningKm}
            isPending={saveSchedule.isPending}
            onPress={save}
            variant="outline"
          >
            저장
          </PendingButton>
        </View>
      ) : null}
      {saveSchedule.error ? (
        <Text className="text-xs font-normal text-[var(--danger)]">{toCollectorErrorMessage(saveSchedule.error)}</Text>
      ) : null}
    </View>
  );
}
