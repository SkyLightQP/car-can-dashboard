import { formatKstDate } from '@car-can-collector/domain/datetime';
import type { ApiKeyView } from '@car-can-collector/trpc';
import { useQueryClient } from '@tanstack/react-query';
import { Text, View } from 'react-native';

import { useTRPC, useTRPCClient } from '@/api/collector-query';
import { DangerConfirmDialog } from '@/screens/settings/DangerConfirmDialog';

export function ApiKeyRow({ apiKey }: { apiKey: ApiKeyView }) {
  const trpc = useTRPC();
  const trpcClient = useTRPCClient();
  const queryClient = useQueryClient();

  const deleteApiKey = async () => {
    await trpcClient.apiKeys.delete.mutate({ id: apiKey.id });
    void queryClient.invalidateQueries(trpc.apiKeys.list.queryFilter());
  };

  return (
    <View className="min-h-16 flex-row items-center gap-3 py-2 pr-2 pl-4">
      <View className="min-w-0 flex-1 flex-col">
        <Text className="text-sm leading-normal font-medium text-foreground" numberOfLines={1}>
          {apiKey.name}
        </Text>
        <Text className="text-xs font-normal text-[var(--muted)] tabular-nums" numberOfLines={1}>
          {formatKstDate(apiKey.createdAt)} 생성
        </Text>
      </View>
      <DangerConfirmDialog
        actionLabel="삭제"
        cancelLabel="취소"
        heading="API 키를 삭제할까요?"
        message={`${apiKey.name} 키를 삭제합니다.`}
        onConfirm={deleteApiKey}
      />
    </View>
  );
}
