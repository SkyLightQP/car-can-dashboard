import { checkMaintenanceScheduleDraft, maintenanceTypeLabels } from '@car-can-collector/domain/maintenance';
import type { MaintenanceScheduleView } from '@car-can-collector/trpc';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, cn, FieldError, Input, Switch, TextField } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { mutationErrorMessage } from '@/screens/settings/mutation-error-message';

const KM_INPUT_PATTERN = /^[\d,]*$/;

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
        <KmField
          errorMessage="1km 이상으로 입력해 주세요."
          isInvalid={invalid.intervalKm}
          km={draft.intervalKm}
          label="정비 주기 (km)"
          onChangeKm={(intervalKm) => setDraft((previous) => ({ ...previous, intervalKm }))}
        />
        <KmField
          errorMessage="0 이상, 정비 주기 이하로 입력해 주세요."
          isInvalid={invalid.warningKm}
          km={draft.warningKm}
          label="임박 구간 (남은 km)"
          onChangeKm={(warningKm) => setDraft((previous) => ({ ...previous, warningKm }))}
        />
      </View>
      {isChanged ? (
        <View className="flex-row justify-end">
          <Button
            className="min-h-11 px-4"
            isDisabled={invalid.intervalKm || invalid.warningKm}
            onPress={save}
            variant="outline"
          >
            저장
          </Button>
        </View>
      ) : null}
      {saveSchedule.error ? (
        <Text className="text-xs font-normal text-[var(--danger)]">{mutationErrorMessage(saveSchedule.error)}</Text>
      ) : null}
    </View>
  );
}

interface KmFieldProps {
  label: string;
  km: number;
  isInvalid: boolean;
  errorMessage: string;
  onChangeKm: (km: number) => void;
}

function KmField({ label, km, isInvalid, errorMessage, onChangeKm }: KmFieldProps) {
  const [text, setText] = useState(formatKmInput(km));

  const changeText = (nextText: string) => {
    if (!KM_INPUT_PATTERN.test(nextText)) return;
    setText(nextText);
    const digits = nextText.replaceAll(',', '');
    onChangeKm(digits ? Number(digits) : Number.NaN);
  };

  return (
    <TextField className="min-w-0 flex-1 gap-1" isInvalid={isInvalid}>
      <Text className="text-xs font-medium text-[var(--muted)]">{label}</Text>
      <Input
        className={cn(
          'android:border android:[elevation:0] h-11 min-h-0 py-2 text-base text-field-foreground tabular-nums',
          !isInvalid && 'android:border-field-border'
        )}
        keyboardType="number-pad"
        onBlur={() => setText(formatKmInput(km))}
        onChangeText={changeText}
        value={text}
      />
      <FieldError className="px-1" classNames={{ text: 'text-xs font-normal' }}>
        {errorMessage}
      </FieldError>
    </TextField>
  );
}

function formatKmInput(km: number): string {
  return Number.isNaN(km) ? '' : km.toLocaleString('ko-KR');
}
