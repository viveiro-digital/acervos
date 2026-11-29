/**
 * Ficha de acervo. Cada acervo é um arquivo YAML em src/content/archives/<id>.yaml
 * e tudo o que a página mostra sai dele. O build falha, apontando arquivo e
 * campo, quando uma ficha não segue este formato. Ver CONTRIBUTING.md.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  accessLevels,
  axes,
  collectionTypes,
  countries,
  formats,
  initiativeTypes,
  keysOf,
  languages,
  recordStatuses,
  stewardshipTypes,
  themes,
} from './data/vocabulary';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a data no formato AAAA-MM-DD');
const url = z.url({ message: 'URL inválida (inclua https://)' });

/** Imagem guardada em public/screenshots/, com a página do acervo que ela mostra. */
const screenshot = z.object({
  file: z.string().regex(/^[a-z0-9-]+\.(jpg|png|webp)$/),
  page: url,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const archives = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/archives' }),
  schema: z
    .object({
      id: z.string().regex(/^[a-z0-9-]+$/, 'id: minúsculas, números e hífen'),
      name: z.string(),
      /** Nome curto para o card, quando o nome completo é longo. */
      short_name: z.string().optional(),
      alternative_names: z.array(z.string()).default([]),
      status: z.enum(keysOf(recordStatuses)),
      /** Posição na página inicial. Fichas sem número vêm depois, em ordem alfabética. */
      order: z.number().int().positive().optional(),

      /** Eixos de memória. Ficam só nos dados, não aparecem no site. */
      axes: z.array(z.enum(keysOf(axes))).min(1),
      kind: z.enum(keysOf(initiativeTypes)),

      /**
       * Texto do card: como a iniciativa se apresenta, copiado do site e no idioma
       * original, com a página de onde veio. Sem `url` quando o site não tem uma
       * frase de apresentação e o texto é do catálogo.
       */
      summary: z.object({
        text: z.string().max(220, 'summary.text: até 220 caracteres'),
        lang: z.enum(keysOf(languages)),
        url: url.optional(),
      }),
      /** Um parágrafo para a página do acervo, sem repetir o summary. */
      description: z.string(),

      site: url,
      collection: url,
      /** Partes da coleção que valem um link direto, cada uma com o que se encontra lá. */
      sections: z.array(z.object({ label: z.string(), url, note: z.string() })).default([]),

      place: z.object({
        countries: z.array(z.enum(keysOf(countries))).min(1),
        region: z.string().optional(),
        city: z.string().optional(),
      }),
      languages: z.array(z.enum(keysOf(languages))).min(1),
      types: z.array(z.enum(keysOf(collectionTypes))).min(1),
      themes: z.array(z.enum(keysOf(themes))).default([]),
      formats: z.array(z.enum(keysOf(formats))).min(1),
      period: z
        .object({
          start: z.number().int().optional(),
          end: z.number().int().optional(),
          /** Texto livre quando o período precisa de explicação. */
          note: z.string().optional(),
        })
        .optional(),
      /** Tamanho do acervo, como a fonte informa. */
      size: z.string().optional(),

      maintainers: z.object({
        kind: z.enum(keysOf(stewardshipTypes)),
        name: z.string().optional(),
        /** Quem cuida da coleção e qual a relação com a comunidade. */
        note: z.string(),
        source: url.optional(),
      }),
      /** Fica só nos dados, não aparece no site. */
      access: z.object({
        level: z.enum(keysOf(accessLevels)),
        note: z.string().optional(),
      }),
      rights: z.object({ text: z.string(), url: url.optional() }).optional(),
      /** Cuidados com material sensível (pessoas retratadas, objetos rituais). */
      care: z.string().optional(),
      /** Vínculo entre quem mantém o catálogo e a iniciativa. */
      disclosure: z.string().optional(),

      /** Item aberto para conferir o que dá para consultar. Fica só nos dados. */
      sample: z.object({
        title: z.string(),
        url,
        seen: z.string(),
      }),
      sources: z.array(z.object({ text: z.string(), url })).default([]),

      cover: screenshot.optional(),
      screen: screenshot.optional(),

      /** Data da última verificação do link `collection` (pnpm links). */
      checked_at: isoDate,
      /** Resultado dessa verificação. */
      link_status: z.enum(['no-ar', 'fora-do-ar']).default('no-ar'),
      /** O que ainda falta conferir. Não aparece no site. */
      pending: z.array(z.string()).default([]),
      created_at: isoDate,
      updated_at: isoDate,
    })
    .superRefine((r, ctx) => {
      if (r.updated_at < r.created_at) {
        ctx.addIssue({ code: 'custom', path: ['updated_at'], message: 'updated_at não pode ser anterior a created_at' });
      }
      if (r.period?.start && r.period.end && r.period.end < r.period.start) {
        ctx.addIssue({ code: 'custom', path: ['period'], message: 'period.end anterior a period.start' });
      }
    }),
});

/** Iniciativas que conferimos e deixamos de fora, com o motivo. */
const excludedArchives = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/excluded-archives' }),
  schema: z.object({
    name: z.string(),
    url: url,
    checked_at: isoDate,
    reason: z.string(),
  }),
});

export const collections = { archives, excludedArchives };
