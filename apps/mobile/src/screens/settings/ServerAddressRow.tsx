import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useSession } from '@/auth/session';
import { Icon } from '@/components/Icon';
import { ServerAddressDialog } from '@/screens/settings/ServerAddressDialog';

export function ServerAddressRow() {
  const { session } = useSession();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  if (session.status === 'noServer') return null;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        className="min-h-[52px] w-full flex-row items-center justify-between gap-3 px-4 py-2"
        onPress={() => setIsDialogOpen(true)}
      >
        <View className="min-w-0 flex-1 flex-col">
          <Text className="text-[15px] leading-normal font-medium text-foreground">서버 주소</Text>
          <Text className="text-[13px] leading-normal font-normal text-[var(--muted)]" numberOfLines={1}>
            {session.server}
          </Text>
        </View>
        <View className="-rotate-90">
          <Icon name="chevronDown" className="size-4" colorClassName="accent-[var(--muted)]" />
        </View>
      </Pressable>
      <ServerAddressDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} />
    </>
  );
}
