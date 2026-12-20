import { Card, Skeleton } from '@heroui/react';

import { headingClass } from '@/components/daily-trip-records-heading';

const SKELETON_ROWS = 7;

export function DailyTripRecordsSkeleton() {
  return (
    <Card className="gap-0 p-0">
      <h2 className={headingClass}>일별 기록</h2>
      <ul aria-busy aria-label="일별 주행 기록 불러오는 중">
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <li
            className="flex min-h-[52px] items-center gap-4 border-t border-[var(--separator)] px-4 md:px-5"
            key={row}
          >
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-4 flex-1 rounded-md" />
            <Skeleton className="size-9 shrink-0 rounded-full" />
          </li>
        ))}
      </ul>
    </Card>
  );
}
