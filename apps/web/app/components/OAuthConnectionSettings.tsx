import { OAuthConnectionRow } from '@/components/OAuthConnectionRow';
import { SettingsCard } from '@/components/SettingsCard';
import type { OAuthConnectionView } from '@car-can-collector/trpc';

export function OAuthConnectionSettings({ connections }: { connections: OAuthConnectionView[] }) {
  return (
    <SettingsCard title="연결된 앱">
      {connections.length === 0 ? (
        <p className="border-t border-[var(--separator)] px-4 py-4 text-sm text-[var(--muted)] sm:px-5">
          연결된 앱이 없습니다.
        </p>
      ) : (
        <ul>
          {connections.map((connection) => (
            <li className="border-t border-[var(--separator)]" key={connection.id}>
              <OAuthConnectionRow connection={connection} />
            </li>
          ))}
        </ul>
      )}
    </SettingsCard>
  );
}
