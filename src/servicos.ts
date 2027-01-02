/**
 * Os Serviços que Giordanna oferece, na página `/servicos` (ADR 0020). São os sete que ela
 * mesma lista nas Credenciais do Sobre, com uma frase cada, separados por quem os procura: quem
 * vai usar o espaço e quem também projeta.
 *
 * Mora em código, como o hero e a CTA: é texto que promete um trabalho em nome dela, e só muda
 * com a aprovação dela. Duas regras do CAU valem para tudo aqui: nenhum preço é publicado
 * (Código de Ética, 5.2.3), e serviço que exige ir ao local não é oferecido a distância (4.2.7).
 *
 * O módulo é texto puro, sem o runtime do Astro, para os testes de unidade o lerem.
 */
export type Servico = {
  nome: string;
  /** O que é, em uma frase, sem prometer etapa, prazo nem quantidade. */
  texto: string;
  /** Exige ir ao local: só nas cidades em que ela atende em pessoa. Os outros, no Brasil todo. */
  exigeVisita: boolean;
};

export type GrupoDeServicos = {
  titulo: string;
  servicos: readonly Servico[];
  /**
   * Os Projetos que mostram o grupo, pelo slug. A sequência deles na página é a Ordem do CMS, e um
   * que saiu de lá é pulado.
   */
  projetos: readonly string[];
};

export const paginaDeServicos = {
  titulo: 'Serviços',
  tituloDaBusca: 'Serviços de arquitetura e interiores em Uberlândia',
  descricao:
    'Reforma em Uberlândia e Araxá. Interiores, consultoria, documentação executiva, modelagem BIM e renderização também a distância, para todo o Brasil.',
  /** A linha do Cartão de compartilhamento. */
  resumo: 'Interiores, reforma, consultoria e documentação executiva.',
  chamada:
    'Para quem quer mudar um espaço, e para escritórios e construtoras que precisam de reforço no\u00a0projeto.',
  atendimento:
    'Presencial em Uberlândia e Araxá, a distância no resto do Brasil. Reforma e medição exigem visita, por isso só nas duas cidades.',
  /** Boa parte foi feita em escritórios de outros: o CAU pede o crédito (5.2.12). */
  credito: 'A equipe de cada projeto está na página dele.',
} as const;

export const gruposDeServicos: readonly GrupoDeServicos[] = [
  {
    titulo: 'Para a sua casa ou o seu negócio',
    servicos: [
      {
        nome: 'Interiores',
        texto: 'Layout, cores, materiais, imagens em 3D e o desenho da marcenaria.',
        exigeVisita: false,
      },
      {
        nome: 'Reforma',
        texto: 'Medição, projeto da mudança e os desenhos que orientam a obra.',
        exigeVisita: true,
      },
      {
        nome: 'Consultoria',
        texto:
          'Avaliação de um imóvel ou de um ambiente antes de decidir: conforto, viabilidade e layout.',
        exigeVisita: false,
      },
    ],
    projetos: ['quarto-essencia-serena', 'entre-tons', 'sala-sindicato'],
  },
  {
    titulo: 'Para escritórios e construtoras',
    servicos: [
      {
        nome: 'Documentação executiva',
        texto: 'Pranchas, memorial e detalhamento de marcenaria, bancadas e revestimentos.',
        exigeVisita: false,
      },
      {
        nome: 'Modelagem BIM',
        texto: 'Modelo em Archicad, do estudo preliminar ao executivo.',
        exigeVisita: false,
      },
      {
        nome: 'Renderização',
        texto: 'Imagens em Enscape para apresentar o projeto ao cliente.',
        exigeVisita: false,
      },
      {
        nome: 'Medição',
        texto: 'Levantamento do imóvel no local e a planta do que existe hoje.',
        exigeVisita: true,
      },
    ],
    projetos: [
      'trattoria-incanto-residence-club',
      'suite-premium-incanto-residence-club',
      'banheiro-chocolate',
    ],
  },
];

/** Todos os Serviços, na ordem da página. */
export const servicos: readonly Servico[] = gruposDeServicos.flatMap((grupo) => grupo.servicos);
