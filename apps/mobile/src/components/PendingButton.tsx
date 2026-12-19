import { Button, cn, Spinner } from 'heroui-native';
import type { ComponentProps } from 'react';
import { useCSSVariable } from 'uniwind';

type ButtonVariant = NonNullable<ComponentProps<typeof Button>['variant']>;

const labelColorVariableByVariant: Record<ButtonVariant, string> = {
  primary: '--accent-foreground',
  secondary: '--accent-soft-foreground',
  tertiary: '--foreground',
  outline: '--default-foreground',
  ghost: '--default-foreground',
  danger: '--danger-foreground',
  'danger-soft': '--danger-soft-foreground',
};

interface PendingButtonProps {
  isPending: boolean;
  isDisabled?: boolean;
  variant: ButtonVariant;
  className?: string;
  onPress: () => void;
  children: string;
}

export function PendingButton({
  isPending,
  isDisabled = false,
  variant,
  className,
  onPress,
  children,
}: PendingButtonProps) {
  const spinnerColor = String(useCSSVariable(labelColorVariableByVariant[variant]));
  const isInactive = isDisabled || isPending;

  return (
    <Button
      accessibilityState={{ busy: isPending, disabled: isInactive }}
      className={cn('gap-1.5', className)}
      isDisabled={isInactive}
      onPress={onPress}
      variant={variant}
    >
      {isPending ? <Spinner color={spinnerColor} size="sm" /> : null}
      <Button.Label>{children}</Button.Label>
    </Button>
  );
}
