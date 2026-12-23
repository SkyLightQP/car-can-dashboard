import { Redirect, Stack } from 'expo-router';

import { CollectorQueryProvider } from '@/api/collector-query';
import { useSession } from '@/auth/session';

export default function SignedInLayout() {
  const { session, expireSession } = useSession();
  if (session.status === 'noServer') return <Redirect href="/server" />;
  if (session.status === 'signedOut') return <Redirect href="/login" />;

  const { server, token } = session;

  return (
    <CollectorQueryProvider key={token} onUnauthorized={() => expireSession(token)} server={server} token={token}>
      <Stack screenOptions={{ headerShown: false }} />
    </CollectorQueryProvider>
  );
}
