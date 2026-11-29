# Sobre a Coleção de Acervos Digitais

Uma iniciativa para colecionar acervos e coleções disponíveis de forma digital, com foco no Brasil e na América Latina.

Muita memória latino-americana está guardada por quem a viveu: ativistas lésbicas e trans, fotógrafos negros, povos indígenas, moradores de favela, gente que faz cartaz e zine. Esses acervos estão online, mas espalhados. O catálogo junta os links num lugar só, com quem mantém cada coleção.

Um projeto do [Viveiro Digital](https://github.com/viveiro-digital/docs).

## O que entra

- Acervos do Brasil e da América Latina com material que dá para consultar online, mesmo que só em parte ou com cadastro. Site que só descreve um acervo físico não entra.
- Acervos cuja fonte diz quem mantém a coleção. Quando o site não informa, a página do acervo diz "Não informado pela fonte".
- Coleções mantidas pelas próprias comunidades, coletivos e organizações de base têm preferência, mas coleções de universidades, pesquisadores e pequenas instituições também entram.

O ponto de partida foi o [*Guia dos Arquivos que não Existem*](https://doi.org/10.11606/9788580891874), organizado por Giselle Beiguelman (FAU-USP, 2026).

## Como cada acervo é conferido

1. Abrir o site da iniciativa e copiar como ela se apresenta. Essa frase, no idioma original, é o texto do card na página inicial.
2. Procurar quem mantém a coleção: uma pessoa, um coletivo, uma associação, uma universidade. Pistas como um e-mail ou um logotipo não bastam.
3. Abrir pelo menos um item do acervo, como uma foto, um PDF ou um áudio, e anotar o que apareceu. Essa anotação fica no campo `sample` do arquivo de dados, não no site.
4. Verificar se o link da coleção está no ar. O script `pnpm links` refaz essa verificação para todos os acervos e grava a data.

Cada acervo é um arquivo YAML em [`src/content/archives/`](../src/content/archives/), com as fontes e o histórico de alterações no git.

## Campos que ficam só nos dados

Alguns campos servem para curadoria e exportação e não aparecem no site:

- `axes`: os eixos de memória (LGBT+, negra, indígena, território, gráfica, feminista, movimentos, som).
- `access.level`: como o material apareceu na consulta. `abre-direto` (abre sem cadastro), `acesso-parcial` (só parte do material, ou miniaturas), `exige-cadastro`, `so-metadados` (descrições sem o item digitalizado).
- `sample`: o item aberto na verificação.
- `pending`: o que falta conferir.

## Imagens

As imagens são capturas de tela de páginas do próprio acervo, com link para a página capturada. Quando a página do acervo mostra pessoas em situação vulnerável ou objetos rituais, a captura é feita de outra página, como a inicial ou o "Sobre". Acervo sem imagem fica em rascunho, fora do site. Acervos que expõem dados pessoais, como nome, endereço e telefone, ficam de fora do catálogo.

## Limites

- Os sites mudam, saem do ar e trocam de endereço. A página de cada acervo mostra quando o link foi verificado pela última vez.
- A busca procura nos dados deste catálogo, não dentro dos acervos.
- O catálogo cresce aos poucos. A falta de um acervo não quer dizer que ele não importa.

## Fora do catálogo

Iniciativas conferidas e deixadas de fora, com o motivo, estão em [`src/content/excluded-archives/`](../src/content/excluded-archives/):

- [Centro de Documentação de Línguas e Culturas Indígenas](https://linguaseculturasindigenas.org.br/repositorio/): o repositório ainda não tem coleções para consultar.
- [Queer Zine Archive Project (QZAP)](https://www.qzap.org/): arquivo de zines queer dos Estados Unidos, fora do recorte latino-americano.
- [Mapeamento dos Terreiros de Salvador](https://terreiros.ceao.ufba.br/): a listagem mostra nome, endereço e telefone de lideranças religiosas.

## Vínculo declarado

Quem mantém o catálogo também colabora com a Biblioteca de Zines, que está entre os acervos. Os dados dela vêm só do que está publicado no site da biblioteca.

## Métricas

O site usa o Google Analytics para contar visitas e cliques que levam aos acervos. O que se digita na busca e as respostas do formulário não são registrados.

## Referências

- [Guia dos Arquivos que não Existem](https://doi.org/10.11606/9788580891874) (Giselle Beiguelman, org., FAU-USP, 2026)
- [Acervos Digitais e Pesquisa, FAU-USP](https://www.acervosdigitais.fau.usp.br/)
