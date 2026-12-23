export type SignedManifest = { manifest: string; signature: string };

export const RUNTIME_VERSION = /^[A-Za-z0-9][A-Za-z0-9._+()-]{0,254}$/;

export function manifestKey(runtimeVersion: string) {
  return `manifests/android/${runtimeVersion}.json`;
}

export function assetKey(sha256: string) {
  return `assets/${sha256}`;
}
