/** Configuração editorial do site. Edite aqui, não nos componentes. */
export const siteConfig = {
  name: 'Coleção de Acervos Digitais',
  subtitle:
    'Um catálogo de acervos digitais do Brasil e da América Latina, com foco em iniciativas independentes e em contato com suas comunidades.',
  description:
    'Um catálogo de acervos digitais do Brasil e da América Latina, com foco em iniciativas independentes e em contato com suas comunidades.',
  shareTitle: 'Coleção de Acervos Digitais',
  shareDescription:
    'Acervos e coleções digitais do Brasil e da América Latina, num lugar só.',
  locale: 'pt-BR',
  analytics: {
    id: 'G-ZWH8XGYVVG',
    site: 'https://viveiro-digital.github.io/acervos-digitais/',
  },
  contactUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScd36uSvVGrMqDMPIS7kQ7NP8kD6Y-TvEVmO4k2Hz90jSF8bQ/viewform',
  contactEmail: 'bibliotecadezines@gmail.com',
  repoUrl: 'https://github.com/viveiro-digital/acervos-digitais' as string | null,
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
