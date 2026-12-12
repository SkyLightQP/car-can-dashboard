import { Skeleton, useIsHydrated } from '@heroui/react';
import type { ReactNode } from 'react';

import { cn } from '@/libs/utils';

interface ChartFrameProps {
  label: string;
  className: string;
  children: ReactNode;
}

export function ChartFrame({ label, className, children }: ChartFrameProps) {
  const isHydrated = useIsHydrated();

  if (!isHydrated) {
    return <Skeleton className={cn('w-full rounded-xl', className)} />;
  }

  return (
    <div aria-label={label} className={className} role="img">
      {children}
    </div>
  );
}
