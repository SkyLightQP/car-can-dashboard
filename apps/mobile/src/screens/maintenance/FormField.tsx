import { cn, FieldError, TextField } from 'heroui-native';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface FormFieldProps {
  label: string;
  isRequired?: boolean;
  error: string | null;
  children: ReactNode;
}

export function FormField({ label, isRequired, error, children }: FormFieldProps) {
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
