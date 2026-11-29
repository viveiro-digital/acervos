#!/usr/bin/env node
// Lista candidatos a novos acervos sem usar IA. O resultado sai sempre igual
// para as mesmas fontes, e uma pessoa (ou um agente) só precisa conferir os
// primeiros da lista.
//
//   pnpm discover                 busca no Wikidata e em scripts/discovery-seeds.txt
//   pnpm discover --seeds-only    só confere os links do arquivo de sementes
//   pnpm discover --limit 300     quantos sites abrir (padrão 200)
//   pnpm discover --refresh       ignora o cache do Wikidata em .discovery/
//
// Passos:
// 1. Junta candidatos: itens do Wikidata de classes como biblioteca digital,
//    arquivo comunitário e museu virtual, em países da América Latina, mais os
//    links colados em scripts/discovery-seeds.txt (um por linha).
// 2. Tira o que já está no catálogo ou em excluded-archives, sites de governo e
//    itens muito conhecidos (muitos artigos na Wikipédia).
// 3. Abre a página inicial de cada um e dá pontos para sinais de coleção online
//    (Tainacan, Omeka, AtoM, Mukurtu, DSpace...) e para palavras ligadas ao foco
//    do catálogo (comunitário, quilombo, LGBT, zine...).
// 4. Grava .discovery/candidates.csv e .discovery/candidates.md, em ordem de pontos.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { YAML } from './_yaml.mjs';

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const LIMIT = Number(opt('limit', 200));
const SEEDS_ONLY = args.includes('--seeds-only');
const OUT = '.discovery';
const UA = 'colecao-de-acervos-digitais-discovery/1.0 (+https://github.com/viveiro-digital/colecao-de-acervos-digitais)';

const COUNTRIES = ['BR', 'AR', 'CL', 'MX', 'BO', 'CO', 'CR', 'CU', 'DO', 'EC', 'GT', 'HN', 'HT', 'NI', 'PA', 'PE', 'PR', 'PY', 'SV', 'UY', 'VE'];
const CLASSES = {
  Q212805: 'biblioteca digital',
  Q1224984: 'arquivo digital',
  Q25105971: 'arquivo comunitário',
  Q1225034: 'museu virtual',
  Q60474998: 'coleção digitalizada',
  Q2945282: 'centro de documentação',
  Q166118: 'arquivo',
};
/** Itens com mais artigos que isto na Wikipédia já são conhecidos demais. */
const MAX_SITELINKS = 8;

const PLATFORMS = [
  ['Tainacan', /tainacan/i],
  ['Omeka', /omeka/i],
  ['AtoM', /access to memory|atom-|ica-atom|accesstomemory/i],
  ['Mukurtu', /mukurtu/i],
  ['DSpace', /dspace/i],
  ['CollectiveAccess', /collectiveaccess|pawtucket/i],
  ['Islandora', /islandora/i],
  ['Pergamum', /pergamum/i],
  ['Koha', /koha/i],
];
const KEYWORDS = [
  'comunitári', 'comunitari', 'coletivo', 'colectivo', 'memória', 'memoria', 'quilomb', 'indígena', 'indigena',
  'originario', 'lgbt', 'trans', 'travesti', 'lésbic', 'lesbic', 'disidencia', 'favela', 'periferia', 'barrio',
  'zine', 'fanzine', 'cartaz', 'afro', 'negr', 'terreiro', 'campesin', 'movimiento', 'movimento', 'sindical',
  'feminis', 'história oral', 'historia oral', 'fotografia', 'fotografía', 'acervo digital', 'archivo digital',
  'catálogo', 'coleção', 'colección', 'digitaliz',
];
const ITEM_HINTS = /\/(items?|obra|objeto|documento|registro|record|handle|show|colec|cole[cç]|acervo)\//i;
const GOV = /\.(gov|gob|mil)(\.[a-z]{2})?$|\.leg\.br$|\.jus\.br$|camara|prefeitura|municipio|assembleia/i;

const host = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};

// Hosts que já estão no catálogo ou foram deixados de fora.
const known = new Set();
for (const dir of ['src/content/archives', 'src/content/excluded-archives']) {
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.yaml'))) {
    const d = YAML.parse(readFileSync(`${dir}/${f}`, 'utf8'));
    for (const u of [d.site, d.collection, d.url]) if (u) known.add(host(u));
  }
}

async function sparql(query) {
  const res = await fetch('https://query.wikidata.org/sparql', {
    method: 'POST',
    headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ query }),
    signal: AbortSignal.timeout(90_000),
  });
  if (!res.ok) throw new Error(`Wikidata respondeu ${res.status}`);
  return (await res.json()).results.bindings;
}

async function fromWikidata() {
  // Guarda a resposta em cache para que rodar de novo dê o mesmo resultado
  // (e não dependa do humor do servidor). --refresh busca de novo.
  const cache = `${OUT}/wikidata.json`;
  if (existsSync(cache) && !args.includes('--refresh')) {
    const rows = JSON.parse(readFileSync(cache, 'utf8'));
    console.error(`wikidata  ${rows.length} itens do cache (${cache}; use --refresh para buscar de novo)`);
    return rows;
  }
  const out = [];
  // Consultas pequenas (poucos países por vez) para não estourar o tempo do servidor.
  const batches = [];
  for (let i = 0; i < COUNTRIES.length; i += 4) batches.push(COUNTRIES.slice(i, i + 4));
  for (const [qid, label] of Object.entries(CLASSES)) {
    let n = 0;
    for (const batch of batches) {
      const query = `SELECT DISTINCT ?item ?itemLabel ?site ?cc ?links WHERE {
        VALUES ?cc { ${batch.map((c) => `"${c}"`).join(' ')} }
        ?country wdt:P297 ?cc .
        ?item wdt:P31 wd:${qid} ; wdt:P17 ?country ; wdt:P856 ?site ; wikibase:sitelinks ?links .
        SERVICE wikibase:label { bd:serviceParam wikibase:language "pt,es,en". }
      }`;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const rows = await sparql(query);
          for (const r of rows) {
            out.push({
              name: r.itemLabel.value,
              url: r.site.value,
              country: r.cc.value,
              source: `wikidata:${label}`,
              ref: r.item.value,
              sitelinks: Number(r.links.value),
            });
          }
          n += rows.length;
          break;
        } catch (e) {
          if (attempt === 3) console.error(`wikidata  ${label} ${batch.join(',')}: falhou (${e.message})`);
          else await new Promise((r) => setTimeout(r, 5000 * attempt));
        }
      }
    }
    console.error(`wikidata  ${label}: ${n}`);
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(cache, JSON.stringify(out, null, 1));
  return out;
}

function fromSeeds() {
  const file = 'scripts/discovery-seeds.txt';
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const [url, ...rest] = l.split(/\s+/);
      return { name: rest.join(' ') || host(url), url, country: '', source: 'sementes', ref: '', sitelinks: 0 };
    });
}

async function inspect(c) {
  try {
    const res = await fetch(c.url, {
      headers: { 'User-Agent': UA, 'Accept-Language': 'pt-BR,es;q=0.9,en;q=0.5' },
      redirect: 'follow',
      signal: AbortSignal.timeout(15_000),
    });
    const html = (await res.text()).slice(0, 400_000);
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').toLowerCase();
    const platforms = PLATFORMS.filter(([, re]) => re.test(html)).map(([n]) => n);
    const words = KEYWORDS.filter((k) => text.includes(k));
    const itemLinks = (html.match(/href="[^"]+"/g) ?? []).filter((h) => ITEM_HINTS.test(h)).length;
    const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '').trim().replace(/\s+/g, ' ');
    const score =
      platforms.length * 5 + Math.min(words.length, 10) + Math.min(itemLinks, 20) / 4 - Math.min(c.sitelinks, MAX_SITELINKS) / 2 +
      (c.source.includes('comunitário') ? 4 : 0);
    return { ...c, status: res.status, final: res.url, title, platforms, words, itemLinks, score: Math.round(score * 10) / 10 };
  } catch (e) {
    return { ...c, status: 0, final: '', title: '', platforms: [], words: [], itemLinks: 0, score: -99, error: e.cause?.code ?? e.name };
  }
}

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
        if (k % 25 === 0) console.error(`aberto   ${k + 1}/${items.length}`);
      }
    }),
  );
  return out;
}

const raw = [...fromSeeds(), ...(SEEDS_ONLY ? [] : await fromWikidata())];
const seen = new Set();
const candidates = raw
  .filter((c) => {
    const h = host(c.url);
    if (!h || known.has(h) || seen.has(h)) return false;
    seen.add(h);
    if (c.source !== 'sementes' && (GOV.test(h) || c.sitelinks > MAX_SITELINKS)) return false;
    return true;
  })
  // Ordem estável: sementes primeiro, depois os menos conhecidos.
  .sort((a, b) => (a.source === 'sementes' ? -1 : 0) - (b.source === 'sementes' ? -1 : 0) || a.sitelinks - b.sitelinks || a.url.localeCompare(b.url))
  .slice(0, LIMIT);

console.error(`\n${raw.length} encontrados, ${candidates.length} para abrir (fora os que já estão no catálogo, de governo ou muito conhecidos)`);
const results = (await pool(candidates, 8, inspect))
  .filter((r) => r.status >= 200 && r.status < 400)
  .sort((a, b) => b.score - a.score || a.url.localeCompare(b.url));

mkdirSync(OUT, { recursive: true });
const csvCell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
const cols = ['score', 'name', 'url', 'country', 'source', 'platforms', 'words', 'itemLinks', 'sitelinks', 'title', 'ref'];
writeFileSync(
  `${OUT}/candidates.csv`,
  [cols.join(','), ...results.map((r) => cols.map((c) => csvCell(Array.isArray(r[c]) ? r[c].join(' ') : r[c])).join(','))].join('\n') + '\n',
);
writeFileSync(
  `${OUT}/candidates.md`,
  `# Candidatos (${results.length})\n\nGerado por \`pnpm discover\`. Confira cada um antes de criar a entrada: abra um item e veja quem mantém.\n\n` +
    results
      .map((r) => `- **${r.score}** [${r.name}](${r.url}) ${r.country} · ${r.platforms.join(', ') || 'sem plataforma conhecida'} · ${r.words.slice(0, 6).join(', ')}`)
      .join('\n') +
    '\n',
);
console.log(`\n${results.length} candidatos no ar. Os 15 primeiros:\n`);
for (const r of results.slice(0, 15)) console.log(`${String(r.score).padStart(5)}  ${r.name}  ${r.url}  ${r.platforms.join(',')}`);
console.log(`\nLista completa em ${OUT}/candidates.md e ${OUT}/candidates.csv`);
