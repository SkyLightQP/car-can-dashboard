import { Redirect, Stack } from 'expo-router';

import { CollectorQueryProvider } from '@/api/collector-query';
import { useSession } from '@/auth/session';

export default function SignedInLayout() {
  const { session, expireSession } = useSession();
  if (session.status !== 'signedIn') return <Redirect href="/login" />;

  const { token } = session;

  return (
    <CollectorQueryProvider key={token} onUnauthorized={() => expireSession(token)} token={token}>
      <Stack screenOptions={{ headerShown: false }} />
    </CollectorQueryProvider>
  );
}
