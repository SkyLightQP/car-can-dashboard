import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    file: { type: 'string' },
    'content-type': { type: 'string' },
    local: { type: 'boolean', default: false },
    remote: { type: 'boolean', default: false },
  },
});
const [resource, kind, command, objectPath] = positionals;
if (`${resource} ${kind} ${command}` !== 'r2 object put') throw new Error('지원하지 않는 명령입니다.');

const r2File = join(import.meta.dirname, 'r2.json');
const r2 = JSON.parse(readFileSync(r2File, 'utf8'));
if (r2.rejectedPath === objectPath) throw new Error('업로드를 거부했습니다.');

r2.uploads.push({
  path: objectPath,
  contentType: values['content-type'],
  local: values.local,
  remote: values.remote,
  base64: readFileSync(values.file, 'base64'),
});
writeFileSync(r2File, JSON.stringify(r2));
