import { Card } from 'heroui-native';
import { Text } from 'react-native';

export function DataLoadError() {
  return (
    <Card className="rounded-2xl p-6">
      <Text className="text-sm font-normal text-[var(--muted)]">
        수집 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.
      </Text>
    </Card>
  );
}
