/** Configuração editorial do site. Edite aqui, não nos componentes. */
export const siteConfig = {
  name: 'Coleção de Acervos Digitais',
  subtitle:
    'Arquivos LGBT+, negros, indígenas, de periferias e de memória gráfica da América Latina, com material para consultar online. Cada ficha diz quem cuida da coleção e o que vimos ao abrir um item.',
  description:
    'Catálogo curado de acervos latino-americanos de memória LGBT+, negra, indígena, de periferias e gráfica, com quem mantém cada coleção e o que dá para consultar online.',
  shareTitle: 'Coleção de Acervos Digitais',
  shareDescription:
    'Arquivos LGBT+, negros, indígenas, de periferias e de memória gráfica da América Latina, com quem cuida de cada um.',
  locale: 'pt-BR',
  analytics: {
    id: 'G-ZWH8XGYVVG',
    site: 'https://viveiro-digital.github.io/colecao-de-acervos-digitais/',
  },
  contactUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScd36uSvVGrMqDMPIS7kQ7NP8kD6Y-TvEVmO4k2Hz90jSF8bQ/viewform',
  contactEmail: 'bibliotecadezines@gmail.com',
  repoUrl: 'https://github.com/viveiro-digital/colecao-de-acervos-digitais' as string | null,
  /** Ainda sem site institucional: o link aponta para o repositório de documentação. */
  viveiro: {
    name: 'Viveiro Digital',
    url: 'https://github.com/viveiro-digital/docs',
    provisional: true,
  },
};

const deployEnv = import.meta.env.DEPLOY_ENV ?? process.env.DEPLOY_ENV;
const siteUrl = import.meta.env.SITE_URL ?? process.env.SITE_URL;

/** Só indexa quando há URL pública definida E o ambiente é produção. */
export const isIndexable = deployEnv === 'production' && Boolean(siteUrl);
