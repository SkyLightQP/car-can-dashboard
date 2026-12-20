import { Button, useIsHydrated, useTheme } from '@heroui/react';

import { MoonIcon } from '@/components/icons/MoonIcon';
import { SunIcon } from '@/components/icons/SunIcon';
import { themeColorByTheme } from '@/libs/theme-color';
import { cn } from '@/libs/utils';

const switchClassByVariant = {
  nav: 'min-h-10 rounded-xl px-3.5 text-[13px] text-[var(--muted)] hover:bg-[var(--default)]',
  row: 'min-h-[52px] px-4 text-[15px]',
};

interface ThemeToggleProps {
  variant: 'icon' | keyof typeof switchClassByVariant;
}

export function ThemeToggle({ variant }: ThemeToggleProps) {
  const isHydrated = useIsHydrated();
  const { resolvedTheme, setTheme } = useTheme('light');
  const isDark = isHydrated && resolvedTheme === 'dark';
  const toggle = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    setTheme(nextTheme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColorByTheme[nextTheme]);
  };

  if (variant === 'icon') {
    return (
      <Button
        aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
        className="size-11 rounded-full bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--foreground)]"
        isIconOnly
        onPress={toggle}
        variant="tertiary"
      >
        {isDark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
      </Button>
    );
  }

  return (
    <button
      aria-checked={isDark}
      className={cn(
        'flex w-full items-center justify-between gap-3 text-left font-medium transition-colors',
        switchClassByVariant[variant]
      )}
      onClick={toggle}
      role="switch"
      type="button"
    >
      다크모드
      <span className={cn('text-[13px] font-normal text-[var(--muted)]', !isHydrated && 'invisible')}>
        {isDark ? '켜짐' : '꺼짐'}
      </span>
    </button>
  );
}
