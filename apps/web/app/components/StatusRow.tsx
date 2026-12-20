import type { ReactNode } from 'react';

export function StatusRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 lg:py-3">
      <dt className="shrink-0 text-[var(--muted)]">{term}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
}
