import { createHash, verify, X509Certificate } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  convertCertificateToCertificatePEM,
  convertKeyPairToPEM,
  generateKeyPair,
  generateSelfSignedCodeSigningCertificate,
} from '@expo/code-signing-certificates';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SignedManifest } from '../src/update-storage.ts';
import { publishUpdate } from './publish-update.ts';

type Upload = { path: string; contentType: string; local: boolean; remote: boolean; base64: string };

const LOCAL_SERVER = 'http://localhost:8787';
const REMOTE_SERVER = 'https://updates.example.com';
const MANIFEST_PATH = 'car-can-dashboard-updates/manifests/android/1.0.0.json';
const BUNDLE = 'bundle bytecode';
const LOGO = 'logo pixels';
const ICON = '<vector />';
const EXPO_CLIENT = { name: 'CCC', scheme: 'car-can-dashboard', version: '1.0.0' };

let root: string;

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

function createSigningPair() {
  const keyPair = generateKeyPair();
  const certificate = generateSelfSignedCodeSigningCertificate({
    keyPair,
    validityNotBefore: new Date(Date.now() - 60_000),
    validityNotAfter: new Date(Date.now() + 86_400_000),
    commonName: 'test',
  });
  return {
    privateKey: convertKeyPairToPEM(keyPair).privateKeyPEM,
    certificate: convertCertificateToCertificatePEM(certificate),
  };
}

function sha256(content: string, encoding: 'hex' | 'base64url') {
  return createHash('sha256').update(content).digest(encoding);
}

function assetPath(content: string) {
  return `car-can-dashboard-updates/assets/${sha256(content, 'hex')}`;
}

function writeAppConfig({ version = '1.0.0', server = LOCAL_SERVER, keyid = 'main' } = {}) {
  const updates = {
    url: `${server}/manifest`,
    codeSigningCertificate: './certs/certificate.pem',
    codeSigningMetadata: { keyid, alg: 'rsa-v1_5-sha256' },
  };
  return writeFile(join(root, 'mobile app/app.json'), JSON.stringify({ expo: { version, updates } }));
}

async function readUploads(): Promise<Upload[]> {
  return JSON.parse(await readFile(join(root, 'r2.json'), 'utf8')).uploads;
}

async function setRejectedPath(rejectedPath: string | null) {
  await writeFile(join(root, 'r2.json'), JSON.stringify({ uploads: await readUploads(), rejectedPath }));
}

async function readSignedManifest(): Promise<SignedManifest> {
  const stored = (await readUploads()).filter(({ path }) => path === MANIFEST_PATH).at(-1);
  return JSON.parse(Buffer.from(stored?.base64 ?? '', 'base64').toString('utf8'));
}

function answerFromStoredUploads(server: string) {
  vi.stubGlobal('fetch', async (input: string | URL) => {
    const { origin, pathname } = new URL(input);
    if (origin !== server) throw new TypeError('fetch failed');
    const isStored = (await readUploads()).some(({ path }) => path === `car-can-dashboard-updates${pathname}`);
    return new Response(null, { status: isStored ? 200 : 404 });
  });
}

function publish({ local = true } = {}) {
  return publishUpdate({
    mobileDir: join(root, 'mobile app'),
    privateKeyFile: join(root, 'private-key.pem'),
    expoCli: join(root, 'expo.mjs'),
    wranglerCli: join(root, 'wrangler.mjs'),
    local,
  });
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'publish update '));
  const { privateKey, certificate } = createSigningPair();

  await cp(join(import.meta.dirname, 'fake-cli'), root, { recursive: true });
  await mkdir(join(root, 'mobile app/certs'), { recursive: true });
  await mkdir(join(root, 'export/_expo/static/js/android'), { recursive: true });
  await mkdir(join(root, 'export/assets'));
  await writeFile(join(root, 'private-key.pem'), privateKey);
  await writeFile(join(root, 'mobile app/certs/certificate.pem'), certificate);
  await writeFile(join(root, 'r2.json'), JSON.stringify({ uploads: [] }));
  await writeFile(join(root, 'expo-client.json'), JSON.stringify(EXPO_CLIENT));
  await writeFile(join(root, 'export/_expo/static/js/android/entry-f54a.hbc'), BUNDLE);
  await writeFile(join(root, 'export/assets/0a328cd9'), LOGO);
  await writeFile(join(root, 'export/assets/98a4e3d0'), ICON);
  await writeFile(
    join(root, 'export/metadata.json'),
    JSON.stringify({
      fileMetadata: {
        android: {
          bundle: '_expo/static/js/android/entry-f54a.hbc',
          assets: [
            { path: 'assets\\0a328cd9', ext: 'png' },
            { path: 'assets/98a4e3d0', ext: 'xml' },
          ],
        },
      },
    })
  );
  await writeAppConfig();
  answerFromStoredUploads(LOCAL_SERVER);
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await rm(root, { recursive: true, force: true });
});

describe('모바일 업데이트 배포', () => {
  it('번들과 자산을 모두 올린 다음 manifest를 올린다', async () => {
    const published = await publish();

    const uploads = await readUploads();
    expect(uploads.slice(0, -1).map(({ base64: _base64, ...upload }) => upload)).toEqual(
      expect.arrayContaining([
        { path: assetPath(BUNDLE), contentType: 'application/javascript', local: true, remote: false },
        { path: assetPath(LOGO), contentType: 'image/png', local: true, remote: false },
        { path: assetPath(ICON), contentType: 'application/xml', local: true, remote: false },
      ])
    );
    expect(uploads).toHaveLength(4);
    expect(uploads.at(-1)).toMatchObject({ path: MANIFEST_PATH, contentType: 'application/json' });
    expect(published).toMatchObject({ runtimeVersion: '1.0.0', uploadedCount: 3 });
  });

  it('앱이 파일을 찾고 검증할 수 있는 manifest를 만든다', async () => {
    const startedAt = Date.now();
    const published = await publish();

    const manifest = JSON.parse((await readSignedManifest()).manifest);
    expect(manifest).toEqual({
      id: published.id,
      createdAt: expect.any(String),
      runtimeVersion: '1.0.0',
      launchAsset: {
        hash: sha256(BUNDLE, 'base64url'),
        key: 'entry-f54a.hbc',
        contentType: 'application/javascript',
        url: `/assets/${sha256(BUNDLE, 'hex')}`,
      },
      assets: [
        {
          hash: sha256(LOGO, 'base64url'),
          key: '0a328cd9',
          contentType: 'image/png',
          fileExtension: '.png',
          url: `/assets/${sha256(LOGO, 'hex')}`,
        },
        {
          hash: sha256(ICON, 'base64url'),
          key: '98a4e3d0',
          contentType: 'application/xml',
          fileExtension: '.xml',
          url: `/assets/${sha256(ICON, 'hex')}`,
        },
      ],
      metadata: {},
      extra: { expoClient: EXPO_CLIENT },
    });
    expect(Date.parse(manifest.createdAt)).toBeGreaterThanOrEqual(startedAt);
    expect(Date.parse(manifest.createdAt)).toBeLessThanOrEqual(Date.now());
  });

  it('manifest 원문은 앱의 인증서로만 검증된다', async () => {
    await publish();

    const { manifest, signature } = await readSignedManifest();
    const [, base64] = signature.match(/^sig="([A-Za-z0-9+/=]+)", keyid="main", alg="rsa-v1_5-sha256"$/) ?? [];
    const appCertificate = new X509Certificate(await readFile(join(root, 'mobile app/certs/certificate.pem')));
    const otherCertificate = new X509Certificate(createSigningPair().certificate);
    const isSignedFor = (body: string, { publicKey }: X509Certificate) =>
      verify('sha256', Buffer.from(body), publicKey, Buffer.from(base64, 'base64'));

    expect(isSignedFor(manifest, appCertificate)).toBe(true);
    expect(isSignedFor(`${manifest} `, appCertificate)).toBe(false);
    expect(isSignedFor(manifest, otherCertificate)).toBe(false);
  });

  it('서명에 앱 설정의 keyid를 쓴다', async () => {
    await writeAppConfig({ keyid: 'rotated' });

    await publish();

    expect((await readSignedManifest()).signature).toContain('keyid="rotated"');
  });

  it('다시 배포하면 바뀐 파일만 올리고 새 id를 쓴다', async () => {
    const first = await publish();
    await writeFile(join(root, 'export/assets/0a328cd9'), 'new logo pixels');
    const second = await publish();

    const uploads = await readUploads();
    expect(uploads.slice(4).map(({ path }) => path)).toEqual([assetPath('new logo pixels'), MANIFEST_PATH]);
    expect(second.uploadedCount).toBe(1);
    expect(second.id).not.toBe(first.id);
    expect(JSON.parse((await readSignedManifest()).manifest).id).toBe(second.id);
  });

  it('업데이트 서버가 이 PC가 아니면 실제 버킷에 올린다', async () => {
    await writeAppConfig({ server: REMOTE_SERVER });
    answerFromStoredUploads(REMOTE_SERVER);

    await publish({ local: false });

    const uploads = await readUploads();
    expect(uploads).toHaveLength(4);
    expect(uploads.every(({ local, remote }) => remote && !local)).toBe(true);
  });
});

describe('배포가 실패하면 manifest를 바꾸지 않는다', () => {
  it('자산을 올리다가 실패한 경우, 다시 실행하면 남은 파일만 올린다', async () => {
    const first = await publish();
    await writeFile(join(root, 'export/_expo/static/js/android/entry-f54a.hbc'), 'new bundle');
    await writeFile(join(root, 'export/assets/98a4e3d0'), 'new icon');
    await setRejectedPath(assetPath('new icon'));

    await expect(publish()).rejects.toThrow();
    expect(JSON.parse((await readSignedManifest()).manifest).id).toBe(first.id);

    await setRejectedPath(null);
    const retried = await publish();
    expect(retried.uploadedCount).toBe(1);
    expect(JSON.parse((await readSignedManifest()).manifest).id).toBe(retried.id);
  });

  it.each([301, 403, 500])('업데이트 서버가 자산 확인에 %i로 응답한 경우', async (status) => {
    vi.stubGlobal('fetch', async () => new Response(null, { status }));

    await expect(publish()).rejects.toThrow();
    expect(await readUploads()).toEqual([]);
  });

  it('업데이트 서버에 연결할 수 없는 경우', async () => {
    answerFromStoredUploads('http://localhost:1');

    await expect(publish()).rejects.toThrow();
    expect(await readUploads()).toEqual([]);
  });

  it('개인키가 앱의 인증서와 짝이 아닌 경우', async () => {
    await writeFile(join(root, 'private-key.pem'), createSigningPair().privateKey);

    await expect(publish()).rejects.toThrow();
    expect(await readUploads()).toEqual([]);
  });

  it('번들을 만들지 못한 경우', async () => {
    await rm(join(root, 'export'), { recursive: true });

    await expect(publish()).rejects.toThrow();
    expect(await readUploads()).toEqual([]);
  });

  it.each(['', '../1.0.0', '1.0.0/beta', '1.0.0 beta'])(
    'Worker가 받지 않는 런타임 버전 "%s"인 경우',
    async (version) => {
      await writeAppConfig({ version });

      await expect(publish()).rejects.toThrow();
      expect(await readUploads()).toEqual([]);
    }
  );

  it.each([
    ['실제 서버를 확인하면서 로컬에 올리려는 경우', REMOTE_SERVER, true],
    ['로컬 서버를 확인하면서 실제 버킷에 올리려는 경우', LOCAL_SERVER, false],
  ])('%s', async (_case, server, local) => {
    await writeAppConfig({ server });
    answerFromStoredUploads(server);

    await expect(publish({ local })).rejects.toThrow();
    expect(await readUploads()).toEqual([]);
  });
});
