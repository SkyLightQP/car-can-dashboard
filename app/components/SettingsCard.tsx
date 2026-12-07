import { Card } from '@heroui/react';
import type { ReactNode } from 'react';

interface SettingsCardProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SettingsCard({ title, action, children }: SettingsCardProps) {
  return (
    <Card className="gap-0 p-0 pb-1">
      <div className="flex min-h-14 items-center justify-between gap-3 py-2 pr-2 pl-4 sm:pl-5">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}
