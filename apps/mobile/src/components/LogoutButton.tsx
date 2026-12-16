import { Pressable, Text } from 'react-native';

import { useSession } from '@/auth/session';

export function LogoutButton() {
  const { signOut } = useSession();

  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-[52px] w-full flex-row items-center px-4"
      onPress={() => void signOut()}
    >
      <Text className="text-[15px] leading-normal font-medium text-[var(--danger)]">로그아웃</Text>
    </Pressable>
  );
}
