/**
 * Os dados estruturados (JSON-LD, vocabulário do schema.org) que o buscador lê nas páginas:
 * a home como `ProfilePage` de Giordanna, que é a `Person`, e o site como `WebSite`, e cada
 * Projeto como `CreativeWork` e cada Serviço como `Service`, na sua página. Todos citam Giordanna
 * pelo mesmo `@id`, para o buscador e as IAs juntarem tudo numa pessoa só.
 *
 * As URLs saem de `site`, a forma canônica (ADR 0007), como no sitemap e no Compartilhe. As
 * imagens são variantes que a própria página já mostra, com o Texto alternativo no `caption`:
 * o retrato do Sobre e as imagens da Galeria. O endereço delas leva um hash e muda quando a
 * imagem muda, mas sai do mesmo build que o HTML. O Projeto Em breve, sem Galeria, fica com o
 * Cartão de compartilhamento.
 */
// A extensão é explícita porque o teste de unidade carrega este módulo pelo runner do Node.
import { contatos, emailExibido, marca, pessoa, site as dadosDoSite } from '../config.ts';
import { rotaDoProjeto, rotaDoServico } from '../rotas.ts';
import type { Servico } from '../servicos.ts';
import { caminhoDoCartao } from './cartoes.ts';

/** Os perfis de Giordanna fora do site. O WhatsApp é um canal, não um perfil. */
const perfis = [
  ...contatos
    .filter(({ tipo }) => tipo === 'linkedin' || tipo === 'behance')
    .map(({ href }) => href),
  ...pessoa.outrosPerfis,
];

/** Uma imagem que a página mostra: o caminho de uma variante do build e o Texto alternativo. */
export type ImagemDaPagina = { caminho: string; textoAlternativo: string };

const objetoDeImagem = ({ caminho, textoAlternativo }: ImagemDaPagina, site: URL) => ({
  '@type': 'ImageObject' as const,
  contentUrl: new URL(caminho, site).href,
  caption: textoAlternativo,
});

/** Giordanna como as outras páginas a citam: pelo `@id` da Person da home. */
const giordanna = (site: URL) => ({
  '@type': 'Person' as const,
  '@id': new URL('/#giordanna', site).href,
  name: marca.nome,
  url: new URL('/', site).href,
});

/** O registro no CAU, sem o qual ninguém exerce arquitetura e urbanismo no Brasil. */
const registroProfissional = {
  '@type': 'EducationalOccupationalCredential' as const,
  name: 'Registro no Conselho de Arquitetura e Urbanismo',
  credentialCategory: 'Registro profissional',
  identifier: marca.registroNoCau,
  recognizedBy: {
    '@type': 'Organization' as const,
    name: 'Conselho de Arquitetura e Urbanismo do Brasil',
    alternateName: 'CAU/BR',
    url: 'https://caubr.gov.br/',
  },
};

/**
 * A home como página de perfil: o Google pede que a página seja sobre uma pessoa ligada ao
 * site, e a home é o Sobre, a Familiaridade e os Depoimentos de Giordanna. A imagem dela é o
 * retrato do Sobre. O número do CAU vai só no registro profissional: numa ProfilePage, o Google
 * lê o `identifier` da Person como um ID interno do site.
 */
export const dadosDoPerfil = (site: URL, retrato: ImagemDaPagina) => ({
  '@context': 'https://schema.org' as const,
  '@type': 'ProfilePage' as const,
  url: new URL('/', site).href,
  inLanguage: 'pt-BR',
  mainEntity: {
    ...giordanna(site),
    jobTitle: pessoa.profissao,
    description: dadosDoSite.descricao,
    image: objetoDeImagem(retrato, site),
    hasCredential: registroProfissional,
    email: emailExibido,
    address: {
      '@type': 'PostalAddress' as const,
      addressLocality: pessoa.cidade,
      addressRegion: pessoa.estado,
      addressCountry: 'BR',
    },
    workLocation: pessoa.cidadesDeAtuacao.map((cidade) => ({
      '@type': 'Place' as const,
      name: `${cidade}, ${pessoa.estado}`,
    })),
    alumniOf: pessoa.formacao.map((name) => ({
      '@type': 'EducationalOrganization' as const,
      name,
    })),
    knowsAbout: pessoa.areas,
    sameAs: perfis,
  },
});

/**
 * O site como `WebSite`: é daqui que o Google tira o nome que mostra acima do endereço nos
 * resultados, em vez do domínio.
 */
export const dadosDoWebSite = (site: URL) => ({
  '@context': 'https://schema.org' as const,
  '@type': 'WebSite' as const,
  name: dadosDoSite.nome,
  alternateName: marca.nome,
  url: new URL('/', site).href,
  inLanguage: 'pt-BR',
  publisher: giordanna(site),
});

/** O que o CreativeWork lê de um Projeto: um recorte dos campos da collection. */
type Obra = {
  titulo: string;
  tipo: string;
  descricao: string;
  local: string;
  ano: string;
  equipe: string;
};

/**
 * O Projeto como obra. A Equipe entra como crédito, em texto, porque é assim que o CMS a
 * guarda; Giordanna entra como colaboradora, o papel que ela tem em todo Projeto do
 * portfólio, mesmo nos que outra pessoa assina. O Ano é texto livre ("2025 (acadêmico)"), e só
 * o ano do começo vira data. As imagens são as da Galeria, na ordem dela.
 */
export const dadosDoProjeto = (
  slug: string,
  obra: Obra,
  site: URL,
  galeria: readonly ImagemDaPagina[],
) => {
  const [ano] = /^\d{4}\b/.exec(obra.ano) ?? [];
  return {
    '@context': 'https://schema.org' as const,
    '@type': 'CreativeWork' as const,
    name: obra.titulo,
    description: obra.descricao,
    genre: obra.tipo,
    url: new URL(rotaDoProjeto(slug), site).href,
    image:
      galeria.length > 0
        ? galeria.map((imagem) => objetoDeImagem(imagem, site))
        : new URL(caminhoDoCartao(rotaDoProjeto(slug)), site).href,
    creditText: obra.equipe,
    contributor: giordanna(site),
    locationCreated: { '@type': 'Place' as const, name: obra.local },
    ...(ano === undefined ? {} : { dateCreated: ano }),
    inLanguage: 'pt-BR',
  };
};

/**
 * O Serviço que a página oferece, com Giordanna como quem o presta e a área que ele atende. Sem
 * `offers`: o preço não é publicado, por regra do CAU (`servicos.ts`).
 */
export const dadosDoServico = (servico: Servico, site: URL) => ({
  '@context': 'https://schema.org' as const,
  '@type': 'Service' as const,
  name: servico.nome,
  serviceType: servico.nome,
  description: servico.descricao,
  url: new URL(rotaDoServico(servico.slug), site).href,
  provider: giordanna(site),
  areaServed:
    servico.areas === 'Brasil'
      ? { '@type': 'Country' as const, name: 'Brasil' }
      : servico.areas.map((cidade) => ({
          '@type': 'City' as const,
          name: `${cidade}, ${pessoa.estado}`,
        })),
});

/**
 * O JSON-LD pronto para ir dentro de um `<script>`. Nenhum campo do CMS aceita `<`, mas o
 * escape não depende disso: um `</script>` no texto fecharia o bloco e viraria HTML.
 */
export const jsonLd = (dados: object): string => JSON.stringify(dados).replace(/</g, '\\u003c');
