import type { ApiKeyView } from '@car-can-collector/trpc';
import { Text, View } from 'react-native';

import { ApiKeyCreateDialog } from '@/screens/settings/ApiKeyCreateDialog';
import { ApiKeyRow } from '@/screens/settings/ApiKeyRow';
import { SettingsCard } from '@/screens/settings/SettingsCard';

export function ApiKeySettings({ apiKeys }: { apiKeys: ApiKeyView[] }) {
  return (
    <SettingsCard action={<ApiKeyCreateDialog />} title="API 키">
      {apiKeys.length === 0 ? (
        <View className="border-t border-[var(--separator)] p-4">
          <Text className="text-sm font-normal text-[var(--muted)]">등록된 키가 없습니다.</Text>
        </View>
      ) : (
        apiKeys.map((apiKey) => (
          <View className="border-t border-[var(--separator)]" key={apiKey.id}>
            <ApiKeyRow apiKey={apiKey} />
          </View>
        ))
      )}
    </SettingsCard>
  );
}
