import { cn, FieldError, Input, TextField } from 'heroui-native';
import type { ComponentPropsWithRef } from 'react';
import { Text, View } from 'react-native';

interface RequiredTextFieldProps extends ComponentPropsWithRef<typeof Input> {
  label: string;
  error: string | null;
}

export function RequiredTextField({ label, error, ...inputProps }: RequiredTextFieldProps) {
  const isInvalid = error !== null;

  return (
    <TextField className="gap-1" isInvalid={isInvalid}>
      <View className="flex-row">
        <Text className={cn('text-sm font-medium', isInvalid ? 'text-danger' : 'text-foreground')}>{label}</Text>
        <Text className="ms-0.5 text-sm font-medium text-danger">*</Text>
      </View>
      <Input
        className={cn(
          'android:border android:[elevation:0] h-10.5 min-h-0 py-2 text-base text-field-foreground',
          !isInvalid && 'android:border-field-border'
        )}
        {...inputProps}
      />
      <FieldError className="px-1" classNames={{ text: 'text-xs' }}>
        {error}
      </FieldError>
    </TextField>
  );
}
