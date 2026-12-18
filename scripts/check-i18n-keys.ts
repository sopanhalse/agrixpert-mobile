// Fails if any locale is missing a key that exists in en.json, or has an extra one.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, '..', 'src', 'i18n', 'locales');

function keys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

const load = (file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8'));
const reference = new Set(keys(load('en.json')));
let failed = false;

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'en.json')) {
  const actual = new Set(keys(load(file)));
  const missing = [...reference].filter((k) => !actual.has(k));
  const extra = [...actual].filter((k) => !reference.has(k));
  if (missing.length || extra.length) {
    failed = true;
    console.error(`${file}: missing [${missing.join(', ')}] extra [${extra.join(', ')}]`);
  }
}

if (failed) process.exit(1);
console.log(`All locales match en.json (${reference.size} keys).`);
