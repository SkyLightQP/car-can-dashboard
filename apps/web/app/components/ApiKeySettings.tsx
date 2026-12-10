import { ApiKeyCreateModal } from '@/components/ApiKeyCreateModal';
import { ApiKeyRow } from '@/components/ApiKeyRow';
import { SettingsCard } from '@/components/SettingsCard';
import type { ApiKeyView } from '@car-can-collector/trpc';

export function ApiKeySettings({ apiKeys }: { apiKeys: ApiKeyView[] }) {
  return (
    <SettingsCard action={<ApiKeyCreateModal />} title="API 키">
      {apiKeys.length === 0 ? (
        <p className="border-t border-[var(--separator)] px-4 py-4 text-sm text-[var(--muted)] sm:px-5">
          등록된 키가 없습니다. 키가 없으면 장치가 데이터를 보낼 수 없으니 키를 생성해 주세요.
        </p>
      ) : (
        <ul>
          {apiKeys.map((apiKey) => (
            <li className="border-t border-[var(--separator)]" key={apiKey.id}>
              <ApiKeyRow apiKey={apiKey} />
            </li>
          ))}
        </ul>
      )}
    </SettingsCard>
  );
}
