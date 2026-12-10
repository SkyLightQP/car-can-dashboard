import type { ReactNode } from 'react';

import { cn } from '@/libs/utils';

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, eyebrow, actions }: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-wrap items-end justify-between gap-3 px-1 lg:pt-2',
        !eyebrow && !actions && 'max-lg:hidden'
      )}
    >
      <div className="flex min-w-0 flex-col">
        {eyebrow ? <span className="text-xs tracking-[0.08em] text-[var(--muted)] tabular-nums">{eyebrow}</span> : null}
        <h1 className="text-[30px] font-semibold tracking-[-0.02em] max-lg:hidden">{title}</h1>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 max-lg:w-full">{actions}</div> : null}
    </header>
  );
}
