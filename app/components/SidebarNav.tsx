import { NavLink } from 'react-router';

import { navItems } from '@/components/nav-items';
import { cn } from '@/libs/utils';

export function SidebarNav() {
  return (
    <nav aria-label="주요 메뉴" className="flex flex-col gap-0.5">
      {navItems.map(({ to, label }) => (
        <NavLink
          className={({ isActive }) =>
            cn(
              'flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold transition-colors',
              isActive
                ? 'bg-[var(--foreground)] text-[var(--surface)]'
                : 'text-[var(--default-foreground)] hover:bg-[var(--default)]'
            )
          }
          end={to === '/'}
          key={to}
          to={to}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
