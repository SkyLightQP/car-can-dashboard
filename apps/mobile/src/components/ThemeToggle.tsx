import { Button } from 'heroui-native';
import { Pressable, Text } from 'react-native';

import { MoonIcon } from '@/components/icons/MoonIcon';
import { SunIcon } from '@/components/icons/SunIcon';
import { useThemeToggle } from '@/theme/theme-preference';

export function ThemeToggle({ variant }: { variant: 'icon' | 'row' }) {
  const { isDark, toggleTheme } = useThemeToggle();

  if (variant === 'icon') {
    return (
      <Button
        accessibilityLabel={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
        className="size-11 rounded-full bg-[var(--surface)]"
        isIconOnly
        onPress={toggleTheme}
        variant="tertiary"
      >
        {isDark ? (
          <SunIcon className="size-5" colorClassName="accent-[var(--muted)]" />
        ) : (
          <MoonIcon className="size-5" colorClassName="accent-[var(--muted)]" />
        )}
      </Button>
    );
  }

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}
      className="min-h-[52px] w-full flex-row items-center justify-between gap-3 px-4"
      onPress={toggleTheme}
    >
      <Text className="text-[15px] leading-normal font-medium text-foreground">다크모드</Text>
      <Text className="text-[13px] leading-normal font-normal text-[var(--muted)]">{isDark ? '켜짐' : '꺼짐'}</Text>
    </Pressable>
  );
}
