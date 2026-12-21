import {
  checkVehicleSettingsDraft,
  RECOMMENDED_TIRE_PSI_MAX,
  VEHICLE_SETTINGS_TEXT_MAX_LENGTH,
} from '@car-can-collector/domain/vehicle-settings';
import type { VehicleSettingsView } from '@car-can-collector/trpc';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Input, TextField } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { toCollectorErrorMessage } from '@/api/collector-error';
import { useTRPC } from '@/api/collector-query';
import { PendingButton } from '@/components/PendingButton';
import { NumberSettingField } from '@/screens/settings/NumberSettingField';
import { SettingsCard } from '@/screens/settings/SettingsCard';

const TEXT_INPUT_CLASS_NAME =
  'android:border android:border-field-border android:[elevation:0] h-11 min-h-0 py-2 text-base text-field-foreground';

export function VehicleSettings({ settings }: { settings: VehicleSettingsView }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(settings);
  const saveSettings = useMutation(
    trpc.settings.vehicle.update.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries(trpc.settings.vehicle.get.queryFilter()),
    })
  );
  const { invalid, changed: isChanged } = checkVehicleSettingsDraft(draft, settings);
  const isPsiInvalid = invalid.recommendedTirePsi;

  const save = () => {
    if (saveSettings.isPending) return;
    saveSettings.mutate(draft);
  };

  return (
    <SettingsCard title="차량 정보">
      <View className="flex-col gap-2.5 border-t border-[var(--separator)] px-4 py-3.5">
        <TextField className="gap-1" isDisabled={saveSettings.isPending}>
          <Text className="text-xs font-medium text-[var(--muted)]">차량 이름</Text>
          <Input
            className={TEXT_INPUT_CLASS_NAME}
            maxLength={VEHICLE_SETTINGS_TEXT_MAX_LENGTH}
            onChangeText={(model) => setDraft((previous) => ({ ...previous, model }))}
            placeholder="예: 아반떼"
            value={draft.model}
          />
        </TextField>
        <View className="flex-row gap-2">
          <TextField className="min-w-0 flex-1 gap-1" isDisabled={saveSettings.isPending}>
            <Text className="text-xs font-medium text-[var(--muted)]">차량번호</Text>
            <Input
              className={TEXT_INPUT_CLASS_NAME}
              maxLength={VEHICLE_SETTINGS_TEXT_MAX_LENGTH}
              onChangeText={(plateNumber) => setDraft((previous) => ({ ...previous, plateNumber }))}
              placeholder="예: 12가 3456"
              value={draft.plateNumber}
            />
          </TextField>
          <NumberSettingField
            allowsDecimal
            errorMessage={`0보다 크고 ${RECOMMENDED_TIRE_PSI_MAX} 이하로 입력해 주세요.`}
            isDisabled={saveSettings.isPending}
            isInvalid={isPsiInvalid}
            label="권장 타이어 공기압 (psi)"
            onChangeValue={(recommendedTirePsi) => setDraft((previous) => ({ ...previous, recommendedTirePsi }))}
            value={draft.recommendedTirePsi}
          />
        </View>
        {isChanged ? (
          <View className="flex-row justify-end">
            <PendingButton
              className="min-h-11 px-4"
              isDisabled={isPsiInvalid}
              isPending={saveSettings.isPending}
              onPress={save}
              variant="outline"
            >
              저장
            </PendingButton>
          </View>
        ) : null}
        {saveSettings.error ? (
          <Text className="text-xs font-normal text-[var(--danger)]">
            {toCollectorErrorMessage(saveSettings.error)}
          </Text>
        ) : null}
      </View>
    </SettingsCard>
  );
}
