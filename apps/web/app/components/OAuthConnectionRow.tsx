import { OAuthConnectionRevokeDialog } from '@/components/OAuthConnectionRevokeDialog';
import { formatKstDate, formatKstShortDateTime } from '@/libs/datetime';
import { oauthConnectionName } from '@/libs/oauth-connection';
import type { OAuthConnectionView } from '@car-can-collector/trpc';

export function OAuthConnectionRow({ connection }: { connection: OAuthConnectionView }) {
  const name = oauthConnectionName(connection);
  const lastUsed = connection.lastTokenIssuedAt ? formatKstShortDateTime(connection.lastTokenIssuedAt) : '-';

  return (
    <div className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-4 sm:pl-5">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium" title={name}>
          {name}
        </span>
        <span className="text-xs text-[var(--muted)] tabular-nums">
          {`${formatKstDate(connection.connectedAt)} 연결 · 최근 사용 ${lastUsed}`}
        </span>
      </div>
      <OAuthConnectionRevokeDialog connection={connection} />
    </div>
  );
}
