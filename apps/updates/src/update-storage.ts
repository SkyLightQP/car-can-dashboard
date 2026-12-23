export type SignedManifest = { manifest: string; signature: string };

export function manifestKey(runtimeVersion: string) {
  return `manifests/android/${runtimeVersion}.json`;
}

export function assetKey(sha256: string) {
  return `assets/${sha256}`;
}
