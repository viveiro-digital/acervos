# Como contribuir

## Sugerir um acervo ou corrigir uma ficha

Use o [formulário](https://viveiro-digital.github.io/colecao-de-acervos-digitais/contribuir/).
Para sugerir um acervo, mande o endereço da coleção, diga quem cuida dela e inclua
o link de um item que dê para abrir online. Para corrigir, mande o link da ficha e
uma fonte que ajude a conferir.

## Editar uma ficha

Cada acervo é um arquivo em `src/content/archives/<id>.yaml`, e tudo o que a página
mostra sai dele. O formato está em [`src/content.config.ts`](src/content.config.ts);
os termos aceitos em `axes`, `kind`, `types`, `themes`, `formats` e nos demais
campos de lista estão em [`src/data/vocabulary.ts`](src/data/vocabulary.ts).

Uma ficha mínima:

```yaml
id: exemplo-de-acervo          # igual ao nome do arquivo
name: Exemplo de Acervo
status: rascunho               # publicado | rascunho
axes: [territorio]             # eixos de memória; só nos dados, não aparecem no site
kind: arquivo
summary: Uma frase sobre o que há na coleção, com até 110 caracteres.
description: >-
  Um parágrafo: quem fez, o que guarda e o que dá para ver online.
  Atribua à fonte o que não conferimos ("segundo o site").
site: https://exemplo.org/
collection: https://exemplo.org/acervo/
place:
  countries: [BR]
languages: [pt]
types: [fotografia]
formats: [imagem]
maintainers:
  kind: comunitario
  note: Quem cuida da coleção e qual a relação com a comunidade.
  source: https://exemplo.org/sobre/
access:
  level: abre-direto
sample:
  title: Nome do item que abrimos
  url: https://exemplo.org/acervo/item-1/
  seen: O que apareceu quando abrimos o item.
checked_at: "2026-11-29"
created_at: "2026-11-29"
updated_at: "2026-11-29"
```

Campos opcionais: `short_name`, `order` (posição na página inicial), `own_words`
(como a iniciativa se apresenta, citado da fonte), `sections`, `themes`, `period`,
`size`, `rights`, `care` (cuidados com material sensível), `disclosure` (vínculo
nosso com a iniciativa), `sources`, `cover` e `screen` (capturas em
`public/screenshots/`) e `pending` (o que falta conferir; não aparece no site).

Antes de publicar uma ficha, alguém precisa abrir um item da coleção e escrever em
`sample.seen` o que viu. Sem isso, ela fica como `rascunho`.

## Conferir

```sh
pnpm check:data   # ids, URLs, datas, capturas
pnpm build        # valida cada ficha contra o formato
pnpm review       # lista o que falta conferir nas fichas
pnpm test:e2e     # testes no navegador
```

Abra um PR com a mudança. Diga na descrição o que foi conferido e em qual fonte.
