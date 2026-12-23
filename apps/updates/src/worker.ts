import { assetKey, manifestKey, type SignedManifest } from './update-storage';

const ASSET_PATH = /^\/assets\/([0-9a-f]{64})$/;
const RUNTIME_VERSION = /^[A-Za-z0-9][A-Za-z0-9._+()-]{0,254}$/;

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

  const stored = await updates.get(assetKey(sha256));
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
