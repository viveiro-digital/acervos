#!/usr/bin/env node
// Lista o que falta conferir em cada entrada (campo `pending`).
// Uso: pnpm review
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { YAML } from './_yaml.mjs';

const DIR = 'src/content/archives';
const records = readdirSync(DIR)
  .filter((f) => f.endsWith('.yaml'))
  .sort()
  .map((f) => YAML.parse(readFileSync(join(DIR, f), 'utf8')))
  .filter((r) => r.pending?.length);

// Rascunhos primeiro: são os que ainda não estão no site.
records.sort((a, b) => (a.status === b.status ? a.id.localeCompare(b.id) : a.status === 'rascunho' ? -1 : 1));

for (const r of records) {
  console.log(`${r.id} (${r.status})`);
  for (const p of r.pending) console.log(`  - ${p}`);
}
console.log(`\n${records.length} entrada(s) com pendências.`);
