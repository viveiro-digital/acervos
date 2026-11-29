#!/usr/bin/env node
// Confere o que o schema (src/content.config.ts) não cobre. Não acessa a rede.
// Uso: pnpm check:data   (o formato completo de cada entrada é validado no build)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { YAML } from './_yaml.mjs';

const DIR = 'src/content/archives';
const SHOTS = 'public/screenshots';
const today = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD no fuso local
const errors = [];
const warnings = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warnings.push(`${f}: ${m}`);

/** Todas as URLs da entrada, com o caminho do campo. */
function urls(obj, path = '') {
  if (typeof obj === 'string') return /^https?:/.test(obj) ? [[path, obj]] : [];
  if (!obj || typeof obj !== 'object') return [];
  return Object.entries(obj).flatMap(([k, v]) => urls(v, path ? `${path}.${k}` : k));
}

const files = readdirSync(DIR).filter((f) => f.endsWith('.yaml')).sort();
const ids = new Map();
const orders = new Map();

for (const f of files) {
  const file = join(DIR, f);
  let r;
  try {
    r = YAML.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    err(file, `YAML inválido: ${e.message.split('\n')[0]}`);
    continue;
  }

  const stem = basename(f, '.yaml');
  if (r.id !== stem) err(file, `id "${r.id}" deve ser igual ao nome do arquivo ("${stem}")`);
  if (ids.has(r.id)) err(file, `id repetido (também em ${ids.get(r.id)})`);
  ids.set(r.id, file);

  if (r.order != null) {
    if (orders.has(r.order)) err(file, `order ${r.order} repetido (também em ${orders.get(r.order)})`);
    orders.set(r.order, file);
  }

  for (const [p, u] of urls(r)) {
    try {
      new URL(u);
    } catch {
      err(file, `URL inválida em ${p}: ${u}`);
    }
    if (u.startsWith('http://')) warn(file, `URL sem https em ${p}: ${u}`);
  }

  for (const d of ['checked_at', 'created_at', 'updated_at']) {
    if (r[d] && String(r[d]) > today) err(file, `${d} está no futuro (${r[d]})`);
  }

  for (const key of ['cover', 'screen']) {
    const shot = r[key];
    if (shot && !existsSync(join(SHOTS, shot.file))) err(file, `${key}.file não existe em ${SHOTS}: ${shot.file}`);
  }

  if (r.status === 'publicado') {
    if (r.sample?.url && r.site && r.sample.url.replace(/\/$/, '') === r.site.replace(/\/$/, ''))
      warn(file, 'a amostra é a página inicial do site; prefira um item específico');
    if (!r.cover) err(file, 'entrada publicada sem cover: sem imagem, fica como rascunho');
  }
}

for (const w of warnings) console.warn('aviso  ', w);
for (const e of errors) console.error('ERRO   ', e);
console.log(`\n${files.length} entradas · ${errors.length} erro(s) · ${warnings.length} aviso(s)`);
process.exit(errors.length ? 1 : 0);
