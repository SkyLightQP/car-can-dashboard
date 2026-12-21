import { cn, FieldError, TextField } from 'heroui-native';
import { Text } from 'react-native';

import { NumberInput } from '@/components/NumberInput';

interface NumberSettingFieldProps {
  label: string;
  value: number;
  isInvalid: boolean;
  errorMessage: string;
  onChangeValue: (value: number) => void;
  allowsDecimal?: boolean;
  isDisabled?: boolean;
}

export function NumberSettingField({
  label,
  value,
  isInvalid,
  errorMessage,
  onChangeValue,
  allowsDecimal = false,
  isDisabled = false,
}: NumberSettingFieldProps) {
  return (
    <TextField className="min-w-0 flex-1 gap-1" isDisabled={isDisabled} isInvalid={isInvalid}>
      <Text className="text-xs font-medium text-[var(--muted)]">{label}</Text>
      <NumberInput
        allowsDecimal={allowsDecimal}
        className={cn(
          'android:border android:[elevation:0] h-11 min-h-0 py-2 text-base text-field-foreground tabular-nums',
          !isInvalid && 'android:border-field-border'
        )}
        onChangeValue={onChangeValue}
        value={value}
      />
      <FieldError className="px-1" classNames={{ text: 'text-xs font-normal' }}>
        {errorMessage}
      </FieldError>
    </TextField>
  );
}
