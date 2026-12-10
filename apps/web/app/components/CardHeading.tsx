import type { ReactNode } from 'react';

import { cn } from '@/libs/utils';

interface CardHeadingProps {
  title: ReactNode;
  caption?: string;
  aside?: ReactNode;
  className?: string;
}

export function CardHeading({ title, caption, aside, className }: CardHeadingProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 flex-col">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {caption ? <span className="text-xs text-[var(--muted)] tabular-nums">{caption}</span> : null}
      </div>
      {aside}
    </div>
  );
}
