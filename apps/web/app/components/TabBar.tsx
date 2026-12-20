import { NavLink } from 'react-router';

import { Icon } from '@/components/Icon';
import { navItems } from '@/components/nav-items';
import { cn } from '@/libs/utils';

export function TabBar({ alertedPath }: { alertedPath: string | null }) {
  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed right-[calc(16px+env(safe-area-inset-right))] bottom-[calc(24px+env(safe-area-inset-bottom))] left-[calc(16px+env(safe-area-inset-left))] z-30 grid h-16 grid-cols-5 gap-0.5 rounded-full border border-[var(--tab-bar-border)] bg-[var(--tab-bar-surface)] p-1 shadow-[var(--tab-bar-shadow)] backdrop-blur-[24px] backdrop-saturate-[1.8] lg:hidden"
    >
      {navItems.map(({ to, tabLabel, icon }) => (
        <NavLink
          className={({ isActive }) =>
            cn(
              'relative flex flex-col items-center justify-center gap-px rounded-full text-[11px] font-semibold transition-colors',
              isActive ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--default-foreground)]'
            )
          }
          end={to === '/'}
          key={to}
          to={to}
        >
          <Icon className="size-[22px]" name={icon} />
          {tabLabel}
          {to === alertedPath ? (
            <>
              <span
                aria-hidden
                className="absolute top-[7px] left-[calc(50%+5px)] size-2 rounded-full bg-[var(--danger)]"
              />
              <span className="sr-only">점검 필요</span>
            </>
          ) : null}
        </NavLink>
      ))}
    </nav>
  );
}
