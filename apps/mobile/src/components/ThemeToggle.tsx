import { Button } from 'heroui-native';

import { MoonIcon, SunIcon } from '@/components/Icons';
import { useThemeToggle } from '@/theme/theme-preference';

export function ThemeToggle() {
  const { isDark, toggleTheme } = useThemeToggle();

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
