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
import { pessoa } from './config.ts';

export type Servico = {
  nome: string;
  /** O que é, em uma frase, sem prometer etapa, prazo nem quantidade. */
  texto: string;
  /** Onde ela o presta, para os dados estruturados: as cidades, se exige visita, ou o país. */
  areas: readonly string[] | 'Brasil';
};

export type GrupoDeServicos = {
  titulo: string;
  servicos: readonly Servico[];
  /** Os Projetos do portfólio que mostram o grupo, pelo slug; um que saiu do CMS é pulado. */
  projetos: readonly string[];
};

export const paginaDeServicos = {
  titulo: 'Serviços',
  tituloDaBusca: 'Serviços de arquitetura e interiores em Uberlândia',
  descricao:
    'Interiores, reforma e consultoria para casa ou negócio, e documentação executiva, modelagem BIM e renderização para escritórios. Uberlândia, Araxá e a distância.',
  /** A linha do Cartão de compartilhamento. */
  resumo: 'Interiores, reforma, consultoria e documentação executiva.',
  chamada: 'Para quem quer mudar um espaço e para escritórios que precisam de reforço no projeto.',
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
        areas: 'Brasil',
      },
      {
        nome: 'Reforma',
        texto: 'Medição, projeto da mudança e os desenhos que orientam a obra.',
        areas: pessoa.cidadesDeAtuacao,
      },
      {
        nome: 'Consultoria',
        texto:
          'Orientação para resolver um ambiente sem obra: posição dos móveis, cores e materiais.',
        areas: 'Brasil',
      },
    ],
    projetos: ['entre-tons', 'quarto-essencia-serena', 'quarto-bosque-encantado'],
  },
  {
    titulo: 'Para escritórios e construtoras',
    servicos: [
      {
        nome: 'Documentação executiva',
        texto: 'Pranchas, memorial e detalhamento de marcenaria, bancadas e revestimentos.',
        areas: 'Brasil',
      },
      {
        nome: 'Modelagem BIM',
        texto: 'Modelo em Archicad, do estudo preliminar ao executivo.',
        areas: 'Brasil',
      },
      {
        nome: 'Renderização',
        texto: 'Imagens em Enscape para apresentar o projeto ao cliente.',
        areas: 'Brasil',
      },
      {
        nome: 'Medição',
        texto: 'Levantamento do imóvel no local e a planta do que existe hoje.',
        areas: pessoa.cidadesDeAtuacao,
      },
    ],
    projetos: [
      'trattoria-incanto-residence-club',
      'suite-premium-incanto-residence-club',
      'consultorio-ginecocare',
    ],
  },
];

/** Todos os Serviços, na ordem da página. */
export const servicos: readonly Servico[] = gruposDeServicos.flatMap((grupo) => grupo.servicos);
