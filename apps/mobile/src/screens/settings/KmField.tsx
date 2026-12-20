import { cn, FieldError, TextField } from 'heroui-native';
import { Text } from 'react-native';

import { NumberInput } from '@/components/NumberInput';

interface KmFieldProps {
  label: string;
  km: number;
  isInvalid: boolean;
  errorMessage: string;
  onChangeKm: (km: number) => void;
}

export function KmField({ label, km, isInvalid, errorMessage, onChangeKm }: KmFieldProps) {
  return (
    <TextField className="min-w-0 flex-1 gap-1" isInvalid={isInvalid}>
      <Text className="text-xs font-medium text-[var(--muted)]">{label}</Text>
      <NumberInput
        className={cn(
          'android:border android:[elevation:0] h-11 min-h-0 py-2 text-base text-field-foreground tabular-nums',
          !isInvalid && 'android:border-field-border'
        )}
        onChangeValue={onChangeKm}
        value={km}
      />
      <FieldError className="px-1" classNames={{ text: 'text-xs font-normal' }}>
        {errorMessage}
      </FieldError>
    </TextField>
  );
}
