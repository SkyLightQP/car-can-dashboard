import { kstDateRangeEndingToday } from '@car-can-collector/domain/datetime';
import {
  checkMaintenanceRecordDraft,
  type MaintenanceIntent,
  type MaintenanceRecordDraft,
  maintenanceTypeLabels,
  maintenanceTypes,
  withRecordType,
} from '@car-can-collector/domain/maintenance';
import type { MaintenanceRecordView, MaintenanceType } from '@car-can-collector/trpc';
import { Button, cn, Dialog, FieldError, Input, Select, TextArea, TextField } from 'heroui-native';
import { type ReactNode, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { type MaintenanceIntentMutation, maintenanceErrorMessage } from '@/screens/maintenance/maintenance-actions';

interface MaintenanceRecordFormProps {
  record?: MaintenanceRecordView;
  defaultOdometerKm: number | null;
  saveRecord: MaintenanceIntentMutation;
  onDone: () => void;
}

function initialForm(
  record: MaintenanceRecordView | undefined,
  defaultOdometerKm: number | null
): MaintenanceRecordDraft {
  if (record) {
    return { ...record };
  }

  return {
    type: null,
    item: '',
    performedOn: kstDateRangeEndingToday(1).to,
    odometerKm: defaultOdometerKm ?? NaN,
    costKrw: NaN,
    note: '',
  };
}

function fieldInputClassName(isInvalid: boolean, className: string): string {
  return cn(
    'android:border android:[elevation:0] min-h-0 py-2 text-base text-field-foreground',
    className,
    !isInvalid && 'android:border-field-border'
  );
}

export function MaintenanceRecordForm({ record, defaultOdometerKm, saveRecord, onDone }: MaintenanceRecordFormProps) {
  const [form, setForm] = useState<MaintenanceRecordDraft>(() => initialForm(record, defaultOdometerKm));
  const [submitted, setSubmitted] = useState(false);
  const [mutedColor, defaultForegroundColor] = useCSSVariable(['--muted', '--default-foreground']).map(String);

  const { invalid, fields } = checkMaintenanceRecordDraft(form);
  const isTypeInvalid = submitted && invalid.type;
  const isItemInvalid = submitted && invalid.item;
  const isDateInvalid = submitted && invalid.performedOn;
  const isOdometerInvalid = submitted && invalid.odometerKm;

  const update = (key: 'item' | 'performedOn' | 'note') => (value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const updateNumber = (key: 'odometerKm' | 'costKrw') => (value: number) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const updateType = (option: { value: string } | undefined) => {
    if (!option) return;
    const type = option.value as MaintenanceType;
    setForm((previous) => withRecordType(previous, type));
  };

  const handleSubmit = () => {
    if (saveRecord.isPending) return;
    setSubmitted(true);

    if (!fields) {
      return;
    }

    const payload: MaintenanceIntent = record
      ? { intent: 'updateRecord', record: { id: record.id, ...fields } }
      : { intent: 'createRecord', record: fields };

    saveRecord.mutate(payload, { onSuccess: onDone });
  };

  return (
    <>
      <Dialog.Title className="text-base leading-6 font-medium text-foreground">
        {record ? '정비 기록 수정' : '정비 기록 추가'}
      </Dialog.Title>
      <ScrollView className="mt-2" keyboardShouldPersistTaps="handled">
        <View className="flex-col gap-4 py-[3px]">
          <FormField error={isTypeInvalid ? '정비 종류를 선택해 주세요.' : null} isRequired label="정비 종류">
            <Select
              onValueChange={updateType}
              value={form.type ? { value: form.type, label: maintenanceTypeLabels[form.type] } : undefined}
            >
              <Select.Trigger className={cn('h-10.5 py-2 pr-[9px] pl-3', isTypeInvalid && 'border-danger')}>
                <Select.Value className="text-base font-normal" placeholder="정비 종류 선택" />
                <Select.TriggerIndicator iconProps={{ size: 16, color: mutedColor }} />
              </Select.Trigger>
              <Select.Portal>
                <Select.Overlay />
                <Select.Content className="gap-1 rounded-3xl p-1.5" presentation="popover" width="trigger">
                  {maintenanceTypes.map((type) => (
                    <Select.Item
                      className="min-h-9 rounded-2xl px-2.5 py-1.5"
                      key={type}
                      label={maintenanceTypeLabels[type]}
                      value={type}
                    >
                      <Select.ItemLabel className="text-sm font-normal text-foreground" />
                      <Select.ItemIndicator iconProps={{ size: 10, color: defaultForegroundColor }} />
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Portal>
            </Select>
          </FormField>
          <FormField error={isItemInvalid ? '정비 항목을 입력해 주세요.' : null} isRequired label="정비 항목">
            <Input
              className={fieldInputClassName(isItemInvalid, 'h-10.5')}
              onChangeText={update('item')}
              placeholder="예: 엔진오일 교환"
              value={form.item}
            />
          </FormField>
          <FormField error={isDateInvalid ? '정비 일자를 입력해 주세요.' : null} isRequired label="정비 일자">
            <Input
              className={fieldInputClassName(isDateInvalid, 'h-10.5')}
              onChangeText={update('performedOn')}
              placeholder="연도-월-일"
              value={form.performedOn}
            />
          </FormField>
          <FormField
            error={isOdometerInvalid ? '정비 시점의 주행거리를 입력해 주세요.' : null}
            isRequired
            label="주행거리 (km)"
          >
            <NumberInput
              isInvalid={isOdometerInvalid}
              onChange={updateNumber('odometerKm')}
              placeholder="48213"
              value={form.odometerKm}
            />
          </FormField>
          <FormField error={null} label="비용 (원)">
            <NumberInput
              isInvalid={false}
              onChange={updateNumber('costKrw')}
              placeholder="92000"
              value={form.costKrw}
            />
          </FormField>
          <FormField error={null} label="메모">
            <TextArea
              className={fieldInputClassName(false, 'h-[90px]')}
              onChangeText={update('note')}
              placeholder="정비소, 사용 부품 등"
              value={form.note}
            />
          </FormField>
          {saveRecord.isError ? (
            <Text accessibilityLiveRegion="polite" className="text-sm font-normal text-[var(--danger)]" role="alert">
              {maintenanceErrorMessage(saveRecord.error)}
            </Text>
          ) : null}
        </View>
      </ScrollView>
      <View className="mt-5 flex-row justify-end gap-2">
        <Button onPress={onDone} variant="tertiary">
          <Button.Label className="text-foreground">취소</Button.Label>
        </Button>
        <Button onPress={handleSubmit} variant="primary">
          {record ? '저장' : '추가'}
        </Button>
      </View>
    </>
  );
}

interface FormFieldProps {
  label: string;
  isRequired?: boolean;
  error: string | null;
  children: ReactNode;
}

function FormField({ label, isRequired, error, children }: FormFieldProps) {
  const isInvalid = error !== null;

  return (
    <TextField className="gap-1" isInvalid={isInvalid}>
      <View className="flex-row">
        <Text className={cn('text-sm font-medium', isInvalid ? 'text-danger' : 'text-foreground')}>{label}</Text>
        {isRequired ? <Text className="ms-0.5 text-sm font-medium text-danger">*</Text> : null}
      </View>
      {children}
      <FieldError className="px-1" classNames={{ text: 'text-xs' }}>
        {error}
      </FieldError>
    </TextField>
  );
}

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder: string;
  isInvalid: boolean;
}

function formatNumber(value: number): string {
  return Number.isNaN(value) ? '' : value.toLocaleString('ko-KR');
}

function parseNumber(text: string): number {
  const digits = text.replaceAll(',', '').trim();
  return digits === '' ? NaN : Number(digits);
}

function NumberInput({ value, onChange, placeholder, isInvalid }: NumberInputProps) {
  const [text, setText] = useState(() => formatNumber(value));

  const changeText = (next: string) => {
    setText(next);
    onChange(parseNumber(next));
  };

  return (
    <Input
      className={fieldInputClassName(isInvalid, 'h-9')}
      keyboardType="number-pad"
      onBlur={() => setText(formatNumber(value))}
      onChangeText={changeText}
      placeholder={placeholder}
      value={text}
    />
  );
}
