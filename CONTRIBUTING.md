# Como contribuir

## Sugerir um acervo ou corrigir uma entrada

Use o [formulário](https://viveiro-digital.github.io/colecao-de-acervos-digitais/contribuir/).
Para sugerir um acervo, mande o endereço da coleção, diga quem cuida dela e inclua
o link de um item que dê para abrir online. Para corrigir, mande o link da entrada e
uma fonte que ajude a conferir.

## Editar uma entrada

Cada acervo é um arquivo em `src/content/archives/<id>.yaml`, e tudo o que a página
mostra sai dele. O formato está em [`src/content.config.ts`](src/content.config.ts);
os termos aceitos em `axes`, `kind`, `types`, `themes`, `formats` e nos demais
campos de lista estão em [`src/data/vocabulary.ts`](src/data/vocabulary.ts).

Uma entrada mínima:

```yaml
id: exemplo-de-acervo          # igual ao nome do arquivo
name: Exemplo de Acervo
status: rascunho               # publicado | rascunho
axes: [territorio]             # eixos de memória; só nos dados, não aparecem no site
kind: arquivo
summary:                       # texto do card: como o acervo se apresenta, copiado do site
  text: Frase copiada literalmente do site, no idioma original, até 220 caracteres.
  lang: pt
  url: https://exemplo.org/sobre/   # sem url quando o site não tem frase de apresentação
description: >-
  Um parágrafo que não repete o summary: o que guarda, de quando, quem fez,
  como se navega. Atribua à fonte o que não deu para confirmar ("segundo o site").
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
access:                        # só nos dados
  level: abre-direto
sample:                        # só nos dados
  title: Nome do item aberto
  url: https://exemplo.org/acervo/item-1/
  seen: O que apareceu ao abrir o item.
checked_at: "2026-11-29"
created_at: "2026-11-29"
updated_at: "2026-11-29"
```

Campos opcionais: `short_name`, `order` (posição na página inicial), `sections`,
`themes`, `period`, `size`, `rights`, `care` (cuidados com material sensível),
`disclosure` (vínculo de quem mantém o catálogo com a iniciativa), `sources`,
`cover` e `screen` (capturas em `public/screenshots/`) e `pending` (o que falta
conferir; não aparece no site).

Cada item de `sections` precisa de um `note` dizendo o que a pessoa encontra ao
clicar. Link que não diz nada à pessoa não entra:

```yaml
sections:
  - label: Clube de Zines
    url: https://www.biblioteca-de-zines.com.br/zines-club
    note: Um tema por mês, com as zines enviadas para cada chamada.
```

`checked_at` e `link_status` dizem quando o link da coleção foi verificado e se
estava no ar. A página do acervo mostra os dois. Para atualizar:

```sh
pnpm links           # todos os acervos
pnpm links <id>      # só um
```

Antes de publicar uma entrada, alguém precisa abrir um item da coleção e escrever em
`sample.seen` o que viu. Sem isso, ela fica como `rascunho`.

## Capturas de tela

Cada card mostra uma captura da página de coleção do acervo. Depois de criar a
entrada, rode:

```sh
pnpm screenshots <id>          # abre o campo `collection` e grava cover e screen
pnpm screenshots <id> --url URL   # usa outra página do acervo
pnpm screenshots --missing     # todas as entradas ainda sem captura
```

Confira as imagens em `public/screenshots/` antes de publicar. Entradas com
`care` são puladas. Para elas, procure uma página que não exponha o material
sensível (a página inicial, o "Sobre") e capture com
`pnpm screenshots <id> --force --url URL`. Se toda página mostrar pessoas
identificáveis, vítimas de violência, dados pessoais ou objetos rituais, deixe
a entrada em `rascunho`. Entrada publicada precisa de imagem: o
`pnpm check:data` acusa erro se faltar. Se a fonte bloquear navegadores
automáticos, o script não salva nada; não tente contornar o bloqueio.

## Conferir

```sh
pnpm check:data   # ids, URLs, datas, capturas
pnpm build        # valida cada entrada contra o formato
pnpm review       # lista o que falta conferir nas entradas
pnpm test:e2e     # testes no navegador
```

Abra um PR com a mudança. Diga na descrição o que foi conferido e em qual fonte.
