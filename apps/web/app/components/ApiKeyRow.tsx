import { ApiKeyDeleteDialog } from '@/components/ApiKeyDeleteDialog';
import { formatKstDate } from '@car-can-collector/domain/datetime';
import type { ApiKeyView } from '@car-can-collector/trpc';

export function ApiKeyRow({ apiKey }: { apiKey: ApiKeyView }) {
  return (
    <div className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-4 sm:pl-5">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium" title={apiKey.name}>
          {apiKey.name}
        </span>
        <span className="truncate text-xs text-[var(--muted)] tabular-nums">
          {formatKstDate(apiKey.createdAt)} 생성
        </span>
      </div>
      <ApiKeyDeleteDialog apiKey={apiKey} />
    </div>
  );
}
