import { sitePath } from './site-path';
import { getCollection, type CollectionEntry } from 'astro:content';
import * as V from '../data/vocabulary';

export type Archive = CollectionEntry<'archives'>['data'];

/** Todas as fichas, inclusive rascunhos, em ordem alfabética. */
export async function getAll(): Promise<Archive[]> {
  const entries = await getCollection('archives');
  return entries.map((e) => e.data).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
}

/** Fichas publicadas, na ordem da página inicial. */
export async function getPublished(): Promise<Archive[]> {
  const published = (await getAll()).filter((r) => r.status === 'publicado');
  return published.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
}

export function lastUpdate(records: Archive[]): string {
  return records.map((r) => r.updated_at).sort().at(-1) ?? '';
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Faixas de período usadas no filtro da página inicial. */
export const periodBuckets = [
  { key: 'ate-1899', label: 'Até 1899', from: -Infinity, to: 1899 },
  { key: '1900-1949', label: '1900–1949', from: 1900, to: 1949 },
  { key: '1950-1999', label: '1950–1999', from: 1950, to: 1999 },
  { key: '2000-hoje', label: '2000 até hoje', from: 2000, to: Infinity },
  { key: 'nao-informado', label: 'Não informado', from: NaN, to: NaN },
] as const;

export function periodKeys(r: Archive): string[] {
  const start = r.period?.start ?? -Infinity;
  const end = r.period?.end ?? Infinity;
  if (start === -Infinity && end === Infinity) return ['nao-informado'];
  return periodBuckets
    .filter((b) => b.key !== 'nao-informado' && start <= b.to && end >= b.from)
    .map((b) => b.key);
}

/** Período em texto curto: "1840–2000", "desde 1950", "até 1999". */
export function periodLabel(r: Archive): string | undefined {
  const p = r.period;
  if (!p) return undefined;
  if (p.start && p.end) return p.start === p.end ? String(p.start) : `${p.start}–${p.end}`;
  if (p.start) return `desde ${p.start}`;
  if (p.end) return `até ${p.end}`;
  return p.note;
}

export function placeLabel(r: Archive): string {
  return [r.place.city, r.place.region, ...r.place.countries.map((c) => V.label(V.countries, c))]
    .filter((v, i, all) => v && all.indexOf(v) === i)
    .join(', ');
}

export function searchFields(r: Archive): [number, string][] {
  const labels = (vocab: Record<string, string>, keys: string[]) => keys.map((k) => V.label(vocab, k));
  return [
    ...[r.name, r.short_name, ...r.alternative_names].filter((v): v is string => Boolean(v)).map((v): [number, string] => [24, v]),
    ...[r.sample.title, ...r.sections.map((s) => s.label)].map((v): [number, string] => [19, v]),
    ...[
      r.place.city, r.place.region, r.maintainers.name,
      ...labels(V.countries, r.place.countries),
      ...labels(V.themes, r.themes),
      ...labels(V.collectionTypes, r.types),
      ...labels(V.formats, r.formats),
      ...labels(V.languages, r.languages),
      V.label(V.initiativeTypes, r.kind),
    ].filter((v): v is string => Boolean(v)).map((v): [number, string] => [15, v]),
    [10, r.summary],
    [5, [r.description, r.own_words?.text, r.sample.seen, r.maintainers.note].filter(Boolean).join(' ')],
  ];
}

/** Contagem de valores de uma faceta entre as fichas. */
export function facetCounts(records: Archive[], pick: (r: Archive) => string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const r of records) for (const k of new Set(pick(r))) m.set(k, (m.get(k) ?? 0) + 1);
  return m;
}

export function recordPath(id: string): string {
  return sitePath(`/acervos/${id}/`);
}
