import { formatKstDate, formatKstShortDateTime } from '@car-can-collector/domain/datetime';
import { oauthConnectionName } from '@car-can-collector/domain/oauth-connection';
import type { OAuthConnectionView } from '@car-can-collector/trpc';
import { useQueryClient } from '@tanstack/react-query';
import { Text, View } from 'react-native';

import { useTRPC, useTRPCClient } from '@/api/collector-query';
import { DangerConfirmDialog } from '@/screens/settings/DangerConfirmDialog';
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

function OAuthConnectionRow({ connection }: { connection: OAuthConnectionView }) {
  const trpc = useTRPC();
  const trpcClient = useTRPCClient();
  const queryClient = useQueryClient();
  const name = oauthConnectionName(connection);
  const lastUsed = connection.lastTokenIssuedAt ? formatKstShortDateTime(connection.lastTokenIssuedAt) : '-';

  const revokeConnection = async () => {
    await trpcClient.oauthConnections.revoke.mutate({ id: connection.id });
    void queryClient.invalidateQueries(trpc.oauthConnections.list.queryFilter());
  };

  return (
    <View className="min-h-16 flex-row items-center gap-3 py-2 pr-2 pl-4">
      <View className="min-w-0 flex-1 flex-col">
        <Text className="text-sm leading-normal font-medium text-foreground" numberOfLines={1}>
          {name}
        </Text>
        <Text className="text-xs font-normal text-[var(--muted)] tabular-nums">
          {`${formatKstDate(connection.connectedAt)} 연결 · 최근 사용 ${lastUsed}`}
        </Text>
      </View>
      <DangerConfirmDialog
        actionLabel="권한 취소"
        cancelLabel="닫기"
        heading="앱 권한을 취소할까요?"
        message={`${name} 앱의 권한을 취소합니다.`}
        onConfirm={revokeConnection}
      />
    </View>
  );
}
