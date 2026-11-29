#!/usr/bin/env node
// Exporta o catálogo para export/acervos.json e export/acervos.csv,
// com os checksums em export/SHA256SUMS. Uso: pnpm export
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { YAML } from './_yaml.mjs';

const DIR = 'src/content/archives';
const records = readdirSync(DIR)
  .filter((f) => f.endsWith('.yaml'))
  .sort()
  .map((f) => YAML.parse(readFileSync(join(DIR, f), 'utf8')));

mkdirSync('export', { recursive: true });
const json = JSON.stringify({ exported_at: new Date().toISOString(), records }, null, 2);
writeFileSync('export/acervos.json', json);

const cols = [
  'id', 'name', 'status', 'axes', 'kind', 'place.countries', 'site', 'collection',
  'access.level', 'maintainers.kind', 'maintainers.name', 'checked_at', 'updated_at',
];
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const cell = (v) => {
  const s = Array.isArray(v) ? v.join('|') : v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const csv = [cols.join(','), ...records.map((r) => cols.map((c) => cell(get(r, c))).join(','))].join('\n') + '\n';
writeFileSync('export/acervos.csv', csv);

const sum = (s) => createHash('sha256').update(s).digest('hex');
writeFileSync('export/SHA256SUMS', `${sum(json)}  acervos.json\n${sum(csv)}  acervos.csv\n`);
console.log(`${records.length} entradas exportadas em export/ (JSON, CSV e SHA256SUMS)`);
