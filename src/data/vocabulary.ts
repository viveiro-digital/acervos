/**
 * Vocabulários do catálogo. Servem para filtrar e buscar; não pretendem
 * classificar as iniciativas de forma definitiva.
 *
 * Para adicionar um termo, inclua a chave (minúsculas, sem acento, hífen
 * como separador) e o rótulo exibido.
 */

/**
 * Eixos de memória, para organizar e exportar os dados.
 * Não aparecem no site.
 */
export const axes = {
  lgbt: 'Memórias LGBT+',
  negra: 'Memória negra',
  indigena: 'Povos indígenas',
  territorio: 'Periferias e territórios',
  grafica: 'Memória gráfica',
} as const;

export const initiativeTypes = {
  arquivo: 'Arquivo',
  acervo: 'Acervo',
  biblioteca: 'Biblioteca',
  museu: 'Museu',
  'projeto-de-pesquisa': 'Projeto de pesquisa',
  plataforma: 'Plataforma',
  diretorio: 'Base de dados',
  'centro-de-documentacao': 'Centro de documentação',
} as const;

/** Quem mantém a coleção. */
export const stewardshipTypes = {
  comunitario: 'A própria comunidade',
  coletivo: 'Coletivo',
  ong: 'Associação ou ONG',
  independente: 'Iniciativa independente',
  universidade: 'Universidade ou grupo de pesquisa',
  governo: 'Poder público',
  parceria: 'Parceria',
  'nao-informado': 'Não informado pela fonte',
} as const;

/** ISO 3166-1 alfa-2. */
export const countries = {
  BR: 'Brasil',
  AR: 'Argentina',
  CL: 'Chile',
  MX: 'México',
  PR: 'Porto Rico',
  LATAM: 'América Latina',
} as const;

/** ISO 639-1. */
export const languages = {
  pt: 'Português',
  es: 'Espanhol',
  en: 'Inglês',
} as const;

export const collectionTypes = {
  zines: 'Zines',
  publicacoes: 'Publicações',
  revistas: 'Revistas',
  jornais: 'Jornais e recortes',
  cartazes: 'Cartazes',
  cordel: 'Cordel',
  tipografia: 'Tipografia',
  'design-editorial': 'Design editorial',
  fotografia: 'Fotografia',
  audiovisual: 'Audiovisual',
  som: 'Som',
  'obras-de-arte': 'Obras de arte',
  objetos: 'Objetos',
  documentos: 'Documentos',
  mapas: 'Mapas',
  dicionarios: 'Dicionários',
} as const;

export const themes = {
  'design-grafico': 'Design gráfico',
  'memoria-lgbt': 'Memória LGBT+',
  'memoria-trans': 'Memória trans',
  'memoria-lesbica': 'Memória lésbica',
  feminismos: 'Feminismos',
  'movimento-negro': 'Movimento negro',
  indigena: 'Povos indígenas',
  quilombola: 'Comunidades quilombolas',
  periferias: 'Periferias urbanas',
  'cultura-popular': 'Cultura popular',
  'publicacao-independente': 'Publicação independente',
  'cartaz-politico': 'Cartaz político',
  ditadura: 'Ditaduras e direitos humanos',
  aids: 'HIV e aids',
  linguas: 'Línguas',
  territorio: 'Território',
  'arte-contemporanea': 'Arte contemporânea',
} as const;

export const formats = {
  imagem: 'Imagem',
  texto: 'Texto',
  pdf: 'PDF',
  audio: 'Áudio',
  video: 'Vídeo',
  metadados: 'Só fichas descritivas',
  visualizacao: 'Mapa interativo',
} as const;

/** Como o material aparece para quem visita, segundo a nossa consulta. */
export const accessLevels = {
  'abre-direto': 'Abre direto',
  'acesso-parcial': 'Parte do material',
  'exige-cadastro': 'Pede cadastro',
  'so-metadados': 'Só fichas descritivas',
} as const;

export const recordStatuses = {
  publicado: 'Publicado',
  rascunho: 'Rascunho',
} as const;

type Keys<T> = [keyof T & string, ...(keyof T & string)[]];
/** Chaves de um vocabulário como tupla para z.enum. */
export const keysOf = <T extends Record<string, string>>(o: T) => Object.keys(o) as Keys<T>;

/** Rótulo para exibição, com a própria chave como reserva. */
export function label(vocab: Record<string, string>, key: string): string {
  return vocab[key] ?? key;
}
