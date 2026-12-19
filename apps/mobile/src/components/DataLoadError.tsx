import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from 'heroui-native';
import { Text } from 'react-native';

import { PendingButton } from '@/components/PendingButton';

export function DataLoadError() {
  const queryClient = useQueryClient();
  const retry = useMutation({ mutationFn: () => queryClient.refetchQueries({ type: 'active' }) });

  return (
    <Card className="items-start gap-4 rounded-2xl p-6">
      <Text className="text-sm font-normal text-[var(--muted)]">
        수집 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.
      </Text>
      <PendingButton
        className="h-10 px-3.5"
        isPending={retry.isPending}
        onPress={() => retry.mutate()}
        variant="tertiary"
      >
        다시 시도
      </PendingButton>
    </Card>
  );
}
