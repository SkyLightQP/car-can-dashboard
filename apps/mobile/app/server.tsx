import { Redirect } from 'expo-router';

import { useSession } from '@/auth/session';
import { AuthCardScreen } from '@/components/AuthCardScreen';
import { ServerAddressForm } from '@/components/ServerAddressForm';

export default function ServerScreen() {
  const { session, connectServer } = useSession();
  if (session.status !== 'noServer') return <Redirect href="/login" />;

  return (
    <AuthCardScreen description="수집 서버 주소를 입력해 주세요." title="서버 연결">
      <ServerAddressForm connectServer={connectServer} submitLabel="연결" />
    </AuthCardScreen>
  );
}
