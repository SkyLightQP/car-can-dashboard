function requiredValue(name: string, configured: string | undefined): string {
  if (!configured) {
    throw new Error(`${name} 값이 비어 있습니다.`);
  }
  return configured;
}

export const env = {
  collectorTrpcUrl: requiredValue('EXPO_PUBLIC_COLLECTOR_TRPC_URL', process.env.EXPO_PUBLIC_COLLECTOR_TRPC_URL),
  collectorAuthUrl: requiredValue('EXPO_PUBLIC_COLLECTOR_AUTH_URL', process.env.EXPO_PUBLIC_COLLECTOR_AUTH_URL),
  appOrigin: requiredValue('EXPO_PUBLIC_APP_ORIGIN', process.env.EXPO_PUBLIC_APP_ORIGIN),
};
