import { cpSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { stdout } from 'node:process';
import { parseArgs } from 'node:util';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    platform: { type: 'string' },
    'output-dir': { type: 'string' },
    type: { type: 'string' },
    json: { type: 'boolean' },
  },
});

if (positionals[0] === 'export' && values.platform === 'android') {
  cpSync(join(import.meta.dirname, 'export'), values['output-dir'], { recursive: true });
}
if (positionals[0] === 'config' && values.type === 'public' && values.json) {
  stdout.write(readFileSync(join(import.meta.dirname, 'expo-client.json')));
}
