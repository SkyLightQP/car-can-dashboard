import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { publishUpdate } from './publish-update.ts';

const { values } = parseArgs({ options: { local: { type: 'boolean', default: false } } });
const mobileDir = join(import.meta.dirname, '../../mobile');

const { id, runtimeVersion, uploadedCount, fileCount } = await publishUpdate({
  mobileDir,
  privateKeyFile: join(homedir(), '.car-can-dashboard/update-signing/private-key.pem'),
  expoCli: createRequire(join(mobileDir, 'package.json')).resolve('expo/bin/cli'),
  wranglerCli: fileURLToPath(new URL('bin/wrangler.js', import.meta.resolve('wrangler/package.json'))),
  local: values.local,
});

process.stdout.write(
  [
    '',
    `업데이트를 ${values.local ? '로컬 R2에' : '실제 서버에'} 배포했습니다.`,
    `  런타임 버전    ${runtimeVersion}`,
    `  업로드한 자산  ${uploadedCount}개 (전체 ${fileCount}개)`,
    `  업데이트 id    ${id}`,
    '',
  ].join('\n')
);
