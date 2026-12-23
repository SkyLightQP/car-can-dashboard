import { execFileSync } from 'node:child_process';
import { createHash, createPrivateKey, randomUUID, sign, verify, X509Certificate, type KeyObject } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

import { assetKey, manifestKey, RUNTIME_VERSION, type SignedManifest } from '../src/update-storage.ts';

type PublishOptions = {
  mobileDir: string;
  privateKeyFile: string;
  expoCli: string;
  wranglerCli: string;
  local: boolean;
};
type CodeSigningMetadata = { keyid: string; alg: string };
type AppConfig = {
  expo: {
    version: string;
    updates: { url: string; codeSigningCertificate: string; codeSigningMetadata: CodeSigningMetadata };
  };
};
type ExportMetadata = {
  fileMetadata: { android: { bundle: string; assets: { path: string; ext: string }[] } };
};

const BUCKET = 'car-can-dashboard-updates';
const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]'];
const CONTENT_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  xml: 'application/xml',
  ttf: 'font/ttf',
  otf: 'font/otf',
};

async function readExportedFile(exportDir: string, exportedPath: string, contentType: string) {
  const path = join(exportDir, ...exportedPath.split(/[\\/]/));
  const digest = createHash('sha256')
    .update(await readFile(path))
    .digest();
  const storageKey = assetKey(digest.toString('hex'));

  return {
    path,
    storageKey,
    manifestAsset: { hash: digest.toString('base64url'), key: basename(path), contentType, url: `/${storageKey}` },
  };
}

async function readExport(exportDir: string) {
  const metadata: ExportMetadata = JSON.parse(await readFile(join(exportDir, 'metadata.json'), 'utf8'));
  const { bundle, assets } = metadata.fileMetadata.android;

  return {
    bundle: await readExportedFile(exportDir, bundle, 'application/javascript'),
    assets: await Promise.all(
      assets.map(async ({ path, ext }) => {
        const file = await readExportedFile(exportDir, path, CONTENT_TYPES[ext] ?? 'application/octet-stream');
        return { ...file, manifestAsset: { ...file.manifestAsset, fileExtension: `.${ext}` } };
      })
    ),
  };
}

function signManifest(
  manifest: string,
  privateKey: KeyObject,
  certificate: X509Certificate,
  { keyid, alg }: CodeSigningMetadata
): SignedManifest {
  const body = Buffer.from(manifest);
  const signature = sign('sha256', body, privateKey);
  if (!verify('sha256', body, certificate.publicKey, signature)) {
    throw new Error('manifest 서명이 앱에 넣은 인증서로 검증되지 않습니다.');
  }

  return { manifest, signature: `sig="${signature.toString('base64')}", keyid="${keyid}", alg="${alg}"` };
}

async function isStored(assetUrl: URL) {
  const { status } = await fetch(assetUrl, { method: 'HEAD', redirect: 'manual' });
  if (status !== 200 && status !== 404) {
    throw new Error(`업데이트 서버에서 자산을 확인하지 못했습니다. HTTP ${status} ${assetUrl}`);
  }
  return status === 200;
}

export async function publishUpdate({ mobileDir, privateKeyFile, expoCli, wranglerCli, local }: PublishOptions) {
  const { expo }: AppConfig = JSON.parse(await readFile(join(mobileDir, 'app.json'), 'utf8'));
  const runtimeVersion = expo.version;
  if (!RUNTIME_VERSION.test(runtimeVersion)) {
    throw new Error(`app.json의 version "${runtimeVersion}"은 런타임 버전으로 쓸 수 없습니다.`);
  }

  const updateUrl = new URL(expo.updates.url);
  if (LOCAL_HOSTNAMES.includes(updateUrl.hostname) !== local) {
    throw new Error(
      local
        ? `--local로는 이 PC의 업데이트 서버에만 배포할 수 있습니다. app.json의 updates.url: ${updateUrl}`
        : `app.json의 updates.url이 이 PC를 가리킵니다. 배포한 Worker 주소로 바꾸거나 --local을 붙이세요: ${updateUrl}`
    );
  }

  const privateKey = createPrivateKey(await readFile(privateKeyFile));
  const certificate = new X509Certificate(await readFile(join(mobileDir, expo.updates.codeSigningCertificate)));
  if (!certificate.checkPrivateKey(privateKey)) {
    throw new Error(`개인키가 앱에 넣은 인증서와 짝이 아닙니다: ${privateKeyFile}`);
  }

  const putObject = (key: string, file: string, contentType: string) => {
    const target = local ? '--local' : '--remote';
    execFileSync(
      process.execPath,
      [wranglerCli, 'r2', 'object', 'put', `${BUCKET}/${key}`, '--file', file, '--content-type', contentType, target],
      { cwd: join(import.meta.dirname, '..'), stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' }
    );
  };

  const workDir = await mkdtemp(join(tmpdir(), 'car-can-dashboard-update-'));
  try {
    const exportDir = join(workDir, 'export');
    execFileSync(process.execPath, [expoCli, 'export', '--platform', 'android', '--output-dir', exportDir], {
      cwd: mobileDir,
      stdio: 'inherit',
    });
    const expoClient = JSON.parse(
      execFileSync(process.execPath, [expoCli, 'config', '--type', 'public', '--json'], {
        cwd: mobileDir,
        encoding: 'utf8',
      })
    );

    const { bundle, assets } = await readExport(exportDir);
    const id = randomUUID();
    const manifest = JSON.stringify({
      id,
      createdAt: new Date().toISOString(),
      runtimeVersion,
      launchAsset: bundle.manifestAsset,
      assets: assets.map(({ manifestAsset }) => manifestAsset),
      metadata: {},
      extra: { expoClient },
    });
    const signedManifestFile = join(workDir, 'signed-manifest.json');
    await writeFile(
      signedManifestFile,
      JSON.stringify(signManifest(manifest, privateKey, certificate, expo.updates.codeSigningMetadata))
    );

    const files = [bundle, ...assets];
    let uploadedCount = 0;
    for (const { path, storageKey, manifestAsset } of files) {
      if (await isStored(new URL(manifestAsset.url, updateUrl))) continue;
      putObject(storageKey, path, manifestAsset.contentType);
      uploadedCount += 1;
    }
    putObject(manifestKey(runtimeVersion), signedManifestFile, 'application/json');

    return { id, runtimeVersion, uploadedCount, fileCount: files.length };
  } finally {
    await rm(workDir, { recursive: true, force: true, maxRetries: 5 });
  }
}
