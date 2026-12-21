import { Button, FieldError, Input, Label, NumberField, Spinner, TextField } from '@heroui/react';
import { useState } from 'react';
import { useFetcher } from 'react-router';

import { SettingsCard } from '@/components/SettingsCard';
import { cn } from '@/libs/utils';
import {
  checkVehicleSettingsDraft,
  RECOMMENDED_TIRE_PSI_MAX,
  VEHICLE_SETTINGS_TEXT_MAX_LENGTH,
  type VehicleSettingsActionResult,
  type VehicleSettingsIntent,
} from '@car-can-collector/domain/vehicle-settings';
import type { VehicleSettingsView } from '@car-can-collector/trpc';

export function VehicleSettings({ settings }: { settings: VehicleSettingsView }) {
  const fetcher = useFetcher<VehicleSettingsActionResult>();
  const [draft, setDraft] = useState(settings);
  const result = fetcher.data;
  const isSaving = fetcher.state !== 'idle';

  const { invalid, changed: isChanged } = checkVehicleSettingsDraft(draft, settings);
  const isPsiInvalid = invalid.recommendedTirePsi;

  const handleSave = () => {
    const payload: VehicleSettingsIntent = { intent: 'updateVehicleSettings', settings: draft };
    void fetcher.submit(payload, { method: 'post', encType: 'application/json', action: '/settings' });
  };

  return (
    <SettingsCard title="차량 정보">
      <div className="flex flex-col gap-2.5 border-t border-[var(--separator)] px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-start sm:gap-3 sm:px-5">
        <TextField
          className="min-w-0 sm:flex-[1_1_180px]"
          isDisabled={isSaving}
          maxLength={VEHICLE_SETTINGS_TEXT_MAX_LENGTH}
          onChange={(model) => setDraft((previous) => ({ ...previous, model }))}
          value={draft.model}
        >
          <Label className="text-xs text-[var(--muted)]">차량 이름</Label>
          <Input className="h-11 sm:h-10" placeholder="예: 아반떼" />
        </TextField>
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <TextField
            className="min-w-0 sm:flex-[1_1_140px]"
            isDisabled={isSaving}
            maxLength={VEHICLE_SETTINGS_TEXT_MAX_LENGTH}
            onChange={(plateNumber) => setDraft((previous) => ({ ...previous, plateNumber }))}
            value={draft.plateNumber}
          >
            <Label className="text-xs text-[var(--muted)]">차량번호</Label>
            <Input className="h-11 sm:h-10" placeholder="예: 12가 3456" />
          </TextField>
          <NumberField
            className="min-w-0 sm:flex-[1_1_140px]"
            isDisabled={isSaving}
            isInvalid={isPsiInvalid}
            minValue={0}
            onChange={(recommendedTirePsi) => setDraft((previous) => ({ ...previous, recommendedTirePsi }))}
            value={draft.recommendedTirePsi}
          >
            <Label className="text-xs text-[var(--muted)]">권장 타이어 공기압 (psi)</Label>
            <NumberField.Group className="h-11 sm:h-10">
              <NumberField.Input className="col-span-full" />
            </NumberField.Group>
            <FieldError>{`0보다 크고 ${RECOMMENDED_TIRE_PSI_MAX} 이하로 입력해 주세요.`}</FieldError>
          </NumberField>
        </div>
        <div className={cn('flex justify-end sm:pt-5', !isChanged && 'max-sm:hidden')}>
          <Button
            className="min-h-11 px-4 sm:min-h-10"
            isDisabled={!isChanged || isPsiInvalid}
            isPending={isSaving}
            onPress={handleSave}
            variant="outline"
          >
            {({ isPending }) => (
              <>
                {isPending ? <Spinner color="current" size="sm" /> : null}
                저장
              </>
            )}
          </Button>
        </div>
        {result && !result.ok ? (
          <p className="text-xs text-[var(--danger)] sm:basis-full sm:text-right">{result.error}</p>
        ) : null}
      </div>
    </SettingsCard>
  );
}
