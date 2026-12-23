import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestHarness } from 'wrangler';

import type { SignedManifest } from './update-storage';

const SHA256 = '1cd930ce886ae1f34d9d05732d83f9c6228dd7b82d625689abb0238d280c9fab';
const UNKNOWN_SHA256 = '0'.repeat(64);
const BUNDLE = new Uint8Array([0xc6, 0x1f, 0xbc, 0x03, 0x00, 0xff, 0x0a]);
const ANDROID_1_0_0 = { 'expo-platform': 'android', 'expo-runtime-version': '1.0.0' };

const published: SignedManifest = {
  manifest: '{ "runtimeVersion":"1.0.0",\n  "id":"81c4114d", "name":"\\ucc28 차량" }\n',
  signature: 'sig="c2lnbmVk+/==", keyid="main", alg="rsa-v1_5-sha256"',
};
const unreachable: SignedManifest = { manifest: '{"leaked":true}', signature: 'sig="leaked"' };

const server = createTestHarness({ workers: [{ configPath: new URL('../wrangler.jsonc', import.meta.url) }] });

beforeAll(async () => {
  await server.listen();
  const { UPDATES } = await server.getWorker<Env>().getEnv();

  await UPDATES.put('manifests/android/1.0.0.json', JSON.stringify(published));
  await UPDATES.put('manifests/android/1.0.0/draft.json', JSON.stringify(unreachable));
  await UPDATES.put('manifests/android/../secret.json', JSON.stringify(unreachable));
  await UPDATES.put('manifests/secret.json', JSON.stringify(unreachable));
  await UPDATES.put('manifests/android/.json', JSON.stringify(unreachable));
  await UPDATES.put(`assets/${SHA256}`, BUNDLE, { httpMetadata: { contentType: 'application/javascript' } });
  await UPDATES.put('assets/notes.txt', 'leaked');
  await UPDATES.put(`assets/${SHA256}/notes.txt`, 'leaked');
  await UPDATES.put(`assets/${SHA256.toUpperCase()}`, 'leaked');
  await UPDATES.put(`assets/${SHA256.slice(1)}`, 'leaked');
  await UPDATES.put(SHA256, 'leaked');
}, 60_000);

afterAll(() => server.close());

describe('GET /manifest', () => {
  it('저장된 manifest 원문을 바꾸지 않고 서명과 함께 응답한다', async () => {
    const response = await server.fetch('/manifest', { headers: ANDROID_1_0_0 });

    expect(response.status).toBe(200);
    expect(Object.fromEntries(response.headers)).toMatchObject({
      'content-type': 'application/expo+json',
      'expo-protocol-version': '1',
      'expo-sfv-version': '0',
      'expo-signature': published.signature,
      'cache-control': 'private, max-age=0',
    });
    expect(Buffer.from(await response.arrayBuffer())).toEqual(Buffer.from(published.manifest));
  });

  it('런타임 버전에 맞는 업데이트가 없으면 204를 응답한다', async () => {
    const response = await server.fetch('/manifest', {
      headers: { ...ANDROID_1_0_0, 'expo-runtime-version': '9.9.9' },
    });

    expect(response.status).toBe(204);
    expect(response.headers.get('expo-protocol-version')).toBe('1');
  });

  it.each([
    ['플랫폼이 android가 아니면', { ...ANDROID_1_0_0, 'expo-platform': 'ios' }],
    ['플랫폼 헤더가 없으면', { 'expo-runtime-version': '1.0.0' }],
    ['런타임 버전 헤더가 없으면', { 'expo-platform': 'android' }],
    ['런타임 버전이 비어 있으면', { ...ANDROID_1_0_0, 'expo-runtime-version': '' }],
    ['런타임 버전이 하위 키를 가리키면', { ...ANDROID_1_0_0, 'expo-runtime-version': '1.0.0/draft' }],
    ['런타임 버전이 상위 키를 가리키면', { ...ANDROID_1_0_0, 'expo-runtime-version': '../secret' }],
    ['런타임 버전이 R2 키 길이를 넘으면', { ...ANDROID_1_0_0, 'expo-runtime-version': '1'.repeat(2000) }],
  ])('%s 400을 응답한다', async (_condition, headers) => {
    const response = await server.fetch('/manifest', { headers });

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('');
  });

  it.each(['HEAD', 'POST', 'PUT', 'DELETE'])('%s 요청에는 405를 응답한다', async (method) => {
    const response = await server.fetch('/manifest', { method, headers: ANDROID_1_0_0 });

    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET');
  });
});

describe('/assets/<SHA-256>', () => {
  it('GET은 저장된 파일과 content-type을 오래 캐시하도록 응답한다', async () => {
    const response = await server.fetch(`/assets/${SHA256}`);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/javascript');
    expect(response.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(BUNDLE);
  });

  it('HEAD는 본문 없이 파일이 있는지 알려준다', async () => {
    const stored = await server.fetch(`/assets/${SHA256}`, { method: 'HEAD' });
    const missing = await server.fetch(`/assets/${UNKNOWN_SHA256}`, { method: 'HEAD' });

    expect(stored.status).toBe(200);
    expect(stored.headers.get('content-type')).toBe('application/javascript');
    expect(await stored.text()).toBe('');
    expect(missing.status).toBe(404);
  });

  it('없는 파일에는 캐시하지 않는 404를 응답한다', async () => {
    const response = await server.fetch(`/assets/${UNKNOWN_SHA256}`);

    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBeNull();
  });

  it.each(['POST', 'PUT', 'DELETE'])('%s 요청에는 405를 응답하고 파일을 바꾸지 않는다', async (method) => {
    const response = await server.fetch(`/assets/${SHA256}`, { method });
    const stored = await server.fetch(`/assets/${SHA256}`);

    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET, HEAD');
    expect(new Uint8Array(await stored.arrayBuffer())).toEqual(BUNDLE);
  });
});

describe('공개하지 않는 경로', () => {
  it.each([
    '/',
    '/manifest/',
    `/${SHA256}`,
    '/assets/',
    '/assets/notes.txt',
    `/assets/${SHA256}/notes.txt`,
    `/assets/${SHA256.toUpperCase()}`,
    `/assets/${SHA256.slice(1)}`,
    '/manifests/android/1.0.0.json',
    '/assets/../manifests/android/1.0.0.json',
    '/assets/%2e%2e/manifests/android/1.0.0.json',
    '/assets/..%2fmanifests%2fandroid%2f1.0.0.json',
  ])('%s 에는 404를 응답한다', async (path) => {
    const response = await server.fetch(path);

    expect(response.status).toBe(404);
    expect(await response.text()).toBe('');
  });
});
