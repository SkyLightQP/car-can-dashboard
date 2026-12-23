import { assetKey, manifestKey, RUNTIME_VERSION, type SignedManifest } from './update-storage';

const ASSET_PATH = /^\/assets\/([0-9a-f]{64})$/;

async function respondWithManifest(request: Request, updates: R2Bucket) {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { allow: 'GET' } });

  const runtimeVersion = request.headers.get('expo-runtime-version') ?? '';
  if (request.headers.get('expo-platform') !== 'android' || !RUNTIME_VERSION.test(runtimeVersion)) {
    return new Response(null, { status: 400 });
  }

  const protocolHeaders = {
    'expo-protocol-version': '1',
    'expo-sfv-version': '0',
    'cache-control': 'private, max-age=0',
  };
  const stored = await updates.get(manifestKey(runtimeVersion));
  if (!stored) return new Response(null, { status: 204, headers: protocolHeaders });

  const { manifest, signature } = await stored.json<SignedManifest>();
  return new Response(manifest, {
    headers: { ...protocolHeaders, 'content-type': 'application/expo+json', 'expo-signature': signature },
  });
}

async function respondWithAsset(request: Request, updates: R2Bucket, sha256: string) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
  }

  const key = assetKey(sha256);
  const stored: (R2Object & { body?: ReadableStream }) | null =
    request.method === 'HEAD' ? await updates.head(key) : await updates.get(key);
  if (!stored) return new Response(null, { status: 404 });

  return new Response(stored.body, {
    headers: {
      'content-type': stored.httpMetadata?.contentType ?? 'application/octet-stream',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/manifest') return respondWithManifest(request, env.UPDATES);

    const sha256 = pathname.match(ASSET_PATH)?.[1];
    if (sha256) return respondWithAsset(request, env.UPDATES, sha256);

    return new Response(null, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
