import { Card } from 'heroui-native';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface SettingsCardProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SettingsCard({ title, action, children }: SettingsCardProps) {
  return (
    <Card className="gap-0 rounded-2xl p-0 pb-1">
      <View className="min-h-14 flex-row items-center justify-between gap-3 py-2 pr-2 pl-4">
        <Text accessibilityRole="header" className="text-[15px] leading-normal font-semibold text-foreground">
          {title}
        </Text>
        {action}
      </View>
      {children}
    </Card>
  );
}
