import { Button, FieldError, Label, NumberField, Spinner, Switch } from '@heroui/react';
import { useState } from 'react';
import { useFetcher } from 'react-router';

import {
  checkMaintenanceScheduleDraft,
  type MaintenanceActionResult,
  type MaintenanceIntent,
  maintenanceTypeLabels,
} from '@car-can-collector/domain/maintenance';
import { cn } from '@/libs/utils';
import type { MaintenanceScheduleView } from '@car-can-collector/trpc';

export function MaintenanceScheduleRow({ schedule }: { schedule: MaintenanceScheduleView }) {
  const fetcher = useFetcher<MaintenanceActionResult>();
  const [draft, setDraft] = useState(schedule);
  const result = fetcher.data;
  const label = maintenanceTypeLabels[schedule.type];

  const { invalid, changed: isChanged } = checkMaintenanceScheduleDraft(draft, schedule);
  const isIntervalInvalid = invalid.intervalKm;
  const isWarningInvalid = invalid.warningKm;

  const handleSave = () => {
    const payload: MaintenanceIntent = { intent: 'updateSchedule', schedule: draft };
    void fetcher.submit(payload, { method: 'post', encType: 'application/json', action: '/settings' });
  };

  return (
    <div className="flex flex-col gap-2.5 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-start sm:gap-3 sm:px-5">
      <div className="flex min-h-11 items-center justify-between gap-3 sm:mt-2 sm:flex-[1_1_180px] sm:flex-row-reverse sm:justify-end sm:self-start">
        <span className="font-semibold">{label}</span>
        <Switch
          aria-label={`${label} 알림`}
          isSelected={draft.enabled}
          onChange={(enabled) => setDraft((previous) => ({ ...previous, enabled }))}
        >
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
          </Switch.Content>
        </Switch>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:contents">
        <NumberField
          className="min-w-0 sm:flex-[1_1_140px]"
          isInvalid={isIntervalInvalid}
          minValue={1}
          onChange={(intervalKm) => setDraft((previous) => ({ ...previous, intervalKm }))}
          value={draft.intervalKm}
        >
          <Label className="text-xs text-[var(--muted)]">정비 주기 (km)</Label>
          <NumberField.Group className="h-11 sm:h-10">
            <NumberField.Input className="col-span-full" />
          </NumberField.Group>
          <FieldError>1km 이상으로 입력해 주세요.</FieldError>
        </NumberField>
        <NumberField
          className="min-w-0 sm:flex-[1_1_140px]"
          isInvalid={isWarningInvalid}
          minValue={0}
          onChange={(warningKm) => setDraft((previous) => ({ ...previous, warningKm }))}
          value={draft.warningKm}
        >
          <Label className="text-xs text-[var(--muted)]">임박 구간 (남은 km)</Label>
          <NumberField.Group className="h-11 sm:h-10">
            <NumberField.Input className="col-span-full" />
          </NumberField.Group>
          <FieldError>0 이상, 정비 주기 이하로 입력해 주세요.</FieldError>
        </NumberField>
      </div>
      <div className={cn('flex justify-end sm:pt-5', !isChanged && 'max-sm:hidden')}>
        <Button
          className="min-h-11 px-4 sm:min-h-10"
          isDisabled={!isChanged || isIntervalInvalid || isWarningInvalid}
          isPending={fetcher.state !== 'idle'}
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
  );
}
