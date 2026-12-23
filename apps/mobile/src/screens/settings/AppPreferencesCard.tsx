import { Card } from 'heroui-native';
import { View } from 'react-native';

import { LogoutButton } from '@/components/LogoutButton';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ServerAddressRow } from '@/screens/settings/ServerAddressRow';

export function AppPreferencesCard() {
  return (
    <Card className="gap-0 rounded-2xl p-0">
      <ServerAddressRow />
      <View className="-mt-px h-px bg-[var(--separator)]" />
      <ThemeToggle variant="row" />
      <View className="-mt-px h-px bg-[var(--separator)]" />
      <LogoutButton />
    </Card>
  );
}
