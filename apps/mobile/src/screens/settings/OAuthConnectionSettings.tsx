import type { OAuthConnectionView } from '@car-can-collector/trpc';
import { Text, View } from 'react-native';

import { OAuthConnectionRow } from '@/screens/settings/OAuthConnectionRow';
import { SettingsCard } from '@/screens/settings/SettingsCard';

export function OAuthConnectionSettings({ connections }: { connections: OAuthConnectionView[] }) {
  return (
    <SettingsCard title="연결된 앱">
      {connections.length === 0 ? (
        <View className="border-t border-[var(--separator)] p-4">
          <Text className="text-sm font-normal text-[var(--muted)]">연결된 앱이 없습니다.</Text>
        </View>
      ) : (
        connections.map((connection) => (
          <View className="border-t border-[var(--separator)]" key={connection.id}>
            <OAuthConnectionRow connection={connection} />
          </View>
        ))
      )}
    </SettingsCard>
  );
}
