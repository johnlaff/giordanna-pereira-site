import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { caminhoDoCartao, cartoesDoSite } from '../../src/compartilhamento/cartoes.ts';
import { lerProjetos } from '../../src/compartilhamento/integracao.ts';
import {
  dadosDoPerfil,
  dadosDoProjeto,
  dadosDoServico,
  dadosDoWebSite,
  jsonLd,
} from '../../src/compartilhamento/dados-estruturados.ts';
import { servicos } from '../../src/servicos.ts';
import { errosDeJsonLd } from '../schema-org.ts';

const site = new URL('https://giordannapereira.arq.br');

const projeto = (id: string, dados: { capa?: string; galeria?: string[] } = {}) => ({
  id,
  data: {
    titulo: `Projeto ${id}`,
    tipo: 'Residencial',
    capa: dados.capa,
    galeria: dados.galeria ?? [],
  },
});

test('cada rota pública tem o seu Cartão, e a home fica com o nome da raiz', () => {
  assert.equal(caminhoDoCartao('/'), '/og/home.jpg');
  assert.equal(caminhoDoCartao('/projetos'), '/og/projetos.jpg');
  assert.equal(caminhoDoCartao('/projetos/mini-casa'), '/og/projetos/mini-casa.jpg');
  assert.equal(caminhoDoCartao('/contato'), '/og/contato.jpg');
});

test('um Projeto chamado "contato" não disputa o Cartão da página de contato', () => {
  // O slug vem do nome do arquivo no CMS; o Cartão do Projeto mora na pasta dos Projetos.
  assert.notEqual(caminhoDoCartao('/projetos/contato'), caminhoDoCartao('/contato'));
});

test('o Cartão de um Projeto leva a Capa, o Tipo e o título', () => {
  const [, , cartao] = cartoesDoSite([
    projeto('edificio-vitalis', {
      capa: 'src/assets/vitalis-torre-sky.webp',
      galeria: ['src/assets/hero.webp'],
    }),
  ]);
  assert.deepEqual(cartao, {
    arquivo: 'og/projetos/edificio-vitalis.jpg',
    fundo: 'src/assets/vitalis-torre-sky.webp',
    olho: 'Residencial',
    titulo: 'Projeto edificio-vitalis',
  });
});

test('sem Capa, o Cartão do Projeto usa a primeira imagem da Galeria', () => {
  const [, , cartao] = cartoesDoSite([
    projeto('mini-casa', { galeria: ['src/assets/loft-render.webp', 'src/assets/loft-p.webp'] }),
  ]);
  assert.equal(cartao?.fundo, 'src/assets/loft-render.webp');
});

test('um Projeto sem imagem nenhuma ganha o Cartão Em breve, sem fundo', () => {
  const [, , cartao] = cartoesDoSite([projeto('mirante-cestes')]);
  assert.equal(cartao?.arquivo, 'og/projetos/mirante-cestes.jpg');
  assert.equal(cartao?.fundo, undefined);
});

test('o site tem um Cartão por rota pública, na ordem do sitemap', () => {
  const cartoes = cartoesDoSite([
    projeto('edificio-vitalis', { capa: 'src/assets/vitalis-torre-sky.webp' }),
    projeto('mirante-cestes'),
  ]);
  assert.deepEqual(
    cartoes.map(({ arquivo }) => arquivo),
    [
      'og/home.jpg',
      'og/projetos.jpg',
      'og/projetos/edificio-vitalis.jpg',
      'og/projetos/mirante-cestes.jpg',
      'og/servicos.jpg',
      'og/servicos/interiores-de-apartamento.jpg',
      'og/servicos/reforma-de-apartamento.jpg',
      'og/servicos/consultoria-on-line.jpg',
      'og/servicos/executivo-e-bim-para-escritorios.jpg',
      'og/contato.jpg',
    ],
  );
});

test('o Cartão de um Serviço usa a imagem do primeiro Projeto de exemplo que ainda está no site', () => {
  // `entre-tons`, o primeiro exemplo de Interiores, saiu do CMS: vale o seguinte.
  const cartao = cartoesDoSite([
    projeto('quarto-bosque-encantado', { capa: 'src/assets/001.webp' }),
  ]).find(({ arquivo }) => arquivo === 'og/servicos/interiores-de-apartamento.jpg');
  assert.equal(cartao?.fundo, 'src/assets/001.webp');
  assert.equal(cartao?.titulo, 'Interiores de apartamento novo');
});

test('a Grade leva a Capa do primeiro Projeto na Ordem', () => {
  const [, grade] = cartoesDoSite([
    projeto('edificio-vitalis', { capa: 'src/assets/vitalis-torre-sky.webp' }),
    projeto('consultorio-ginecocare', { capa: 'src/assets/gineco-r04.webp' }),
  ]);
  assert.equal(grade?.fundo, 'src/assets/vitalis-torre-sky.webp');
  assert.equal(grade?.titulo, 'Projetos');
});

test('a home abre com o hero e o contato com a chamada da página', () => {
  const cartoes = cartoesDoSite([]);
  const [home, contato] = [cartoes[0], cartoes.at(-1)];
  assert.equal(home?.fundo, 'src/assets/hero.webp');
  assert.equal(home?.titulo, 'Espaços projetados');
  assert.equal(home?.enfase, 'para viver.');
  assert.equal(contato?.olho, 'Contato');
  assert.equal(contato?.titulo, 'Tem um projeto para tirar do\u00a0papel?');
});

const retrato = {
  caminho: '/_astro/retrato-cv.abc_123.webp',
  textoAlternativo: 'Retrato de Giordanna Pereira com capacete de obra',
};

test('a home é a ProfilePage de Giordanna, a Person com os perfis dela e a cidade', () => {
  const perfil = dadosDoPerfil(site, retrato);
  assert.deepEqual(errosDeJsonLd(perfil), []);
  assert.equal(perfil['@type'], 'ProfilePage');
  assert.equal(perfil.url, 'https://giordannapereira.arq.br/');
  const pessoa = perfil.mainEntity;
  assert.equal(pessoa['@type'], 'Person');
  assert.equal(pessoa.name, 'Giordanna Pereira');
  assert.equal(pessoa.url, 'https://giordannapereira.arq.br/');
  assert.deepEqual(pessoa.sameAs, [
    'https://www.linkedin.com/in/giordannapb',
    'https://behance.net/giordannaborges',
    'https://www.instagram.com/giordannapb',
  ]);
  assert.equal(pessoa.address.addressLocality, 'Uberlândia');
  assert.equal('identifier' in pessoa, false, 'o número do CAU vai no registro profissional');
});

test('a Person diz onde ela atende, onde estudou e do que trabalha', () => {
  const pessoa = dadosDoPerfil(site, retrato).mainEntity;
  assert.deepEqual(
    pessoa.workLocation.map(({ name }) => name),
    ['Uberlândia, MG', 'Araxá, MG'],
  );
  assert.deepEqual(
    pessoa.alumniOf.map(({ name }) => name),
    ['Universidade Federal de Uberlândia', 'CEFET-MG'],
  );
  assert.ok(pessoa.knowsAbout.includes('Design de interiores'));
  // A descrição é o que o buscador pode citar: a cidade e o alcance nacional, juntos.
  assert.match(pessoa.description, /Uberlândia/);
  assert.match(pessoa.description, /todo o Brasil/);
});

test('a Person mostra o retrato do Sobre e o registro profissional no CAU', () => {
  const pessoa = dadosDoPerfil(site, retrato).mainEntity;
  assert.deepEqual(pessoa.image, {
    '@type': 'ImageObject',
    contentUrl: 'https://giordannapereira.arq.br/_astro/retrato-cv.abc_123.webp',
    caption: 'Retrato de Giordanna Pereira com capacete de obra',
  });
  // O número é o do rodapé; quem registra arquitetos e urbanistas no Brasil é o CAU.
  assert.deepEqual(pessoa.hasCredential, {
    '@type': 'EducationalOccupationalCredential',
    name: 'Registro no Conselho de Arquitetura e Urbanismo',
    credentialCategory: 'Registro profissional',
    identifier: 'A333733-2',
    recognizedBy: {
      '@type': 'Organization',
      name: 'Conselho de Arquitetura e Urbanismo do Brasil',
      alternateName: 'CAU/BR',
      url: 'https://caubr.gov.br/',
    },
  });
});

test('a home descreve o site como WebSite, com o nome que o Google mostra', () => {
  const website = dadosDoWebSite(site);
  assert.deepEqual(errosDeJsonLd(website), []);
  assert.equal(website.name, 'Giordanna Pereira Arquitetura');
  assert.equal(website.alternateName, 'Giordanna Pereira');
  assert.equal(website.url, 'https://giordannapereira.arq.br/');
});

const campos = {
  titulo: 'Edifício Vitalis',
  tipo: 'Comercial · Bem-estar',
  descricao: 'Edifício comercial dedicado ao bem-estar.',
  local: 'Uberlândia · MG',
  ano: '2025 (acadêmico)',
  equipe: 'Escritório Jaspe',
};

test('cada Projeto é um CreativeWork, com a Ficha técnica e as imagens da Galeria', () => {
  const obra = dadosDoProjeto('edificio-vitalis', campos, site, [
    { caminho: '/_astro/hero.abc_1.webp', textoAlternativo: 'Fachada curva com brises de madeira' },
    { caminho: '/_astro/vitalis-d07.def_2.webp', textoAlternativo: 'Recepção com balcão curvo' },
  ]);
  assert.deepEqual(errosDeJsonLd(obra), []);
  assert.equal(obra['@type'], 'CreativeWork');
  assert.equal(obra.name, 'Edifício Vitalis');
  assert.equal(obra.genre, 'Comercial · Bem-estar');
  assert.equal(obra.url, 'https://giordannapereira.arq.br/projetos/edificio-vitalis');
  // Na ordem da Galeria, cada uma com o Texto alternativo dela no `caption`.
  assert.deepEqual(obra.image, [
    {
      '@type': 'ImageObject',
      contentUrl: 'https://giordannapereira.arq.br/_astro/hero.abc_1.webp',
      caption: 'Fachada curva com brises de madeira',
    },
    {
      '@type': 'ImageObject',
      contentUrl: 'https://giordannapereira.arq.br/_astro/vitalis-d07.def_2.webp',
      caption: 'Recepção com balcão curvo',
    },
  ]);
  assert.equal(obra.creditText, 'Escritório Jaspe');
  assert.equal(obra.dateCreated, '2025');
  assert.deepEqual(obra.locationCreated, { '@type': 'Place', name: 'Uberlândia · MG' });
});

test('o WebSite e cada Projeto citam Giordanna pelo mesmo @id da ProfilePage', () => {
  const id = dadosDoPerfil(site, retrato).mainEntity['@id'];
  assert.equal(id, 'https://giordannapereira.arq.br/#giordanna');
  assert.equal(dadosDoWebSite(site).publisher['@id'], id);
  assert.equal(dadosDoProjeto('x', campos, site, []).contributor['@id'], id);
});

test('o Projeto Em breve, sem Galeria, tem o Cartão como imagem', () => {
  const obra = dadosDoProjeto('edificio-vitalis', campos, site, []);
  assert.equal(obra.image, 'https://giordannapereira.arq.br/og/projetos/edificio-vitalis.jpg');
  assert.deepEqual(errosDeJsonLd(obra), []);
});

test('um Ano que não começa por um ano fica fora do dateCreated', () => {
  // O Ano é texto livre no CMS; o schema.org só aceita data ISO nesse campo.
  const obra = dadosDoProjeto('x', { ...campos, ano: 'em andamento' }, site, []);
  assert.equal('dateCreated' in obra, false);
  assert.deepEqual(errosDeJsonLd(obra), []);
});

test('o validador reprova propriedade que o schema.org não tem e URL relativa', () => {
  // O teste do teste: sem isto, um validador que aprova tudo passaria os dois acima.
  assert.notDeepEqual(
    errosDeJsonLd({ '@context': 'https://schema.org', '@type': 'Person', name: 'G', cor: 'azul' }),
    [],
  );
  assert.notDeepEqual(
    errosDeJsonLd({ '@context': 'https://schema.org', '@type': 'CreativeWork', url: '/projetos' }),
    [],
  );
  // `image` aceita URL ou ImageObject, mas o ImageObject continua conferido por dentro.
  const comImagem = (image: unknown) =>
    errosDeJsonLd({ '@context': 'https://schema.org', '@type': 'CreativeWork', image });
  assert.deepEqual(comImagem('https://giordannapereira.arq.br/a.webp'), []);
  assert.deepEqual(
    comImagem({ '@type': 'ImageObject', contentUrl: 'https://giordannapereira.arq.br/a.webp' }),
    [],
  );
  assert.notDeepEqual(comImagem({ '@type': 'ImageObject', contentUrl: '/a.webp' }), []);
  assert.notDeepEqual(comImagem({ '@type': 'ImageObject', legenda: 'Fachada' }), []);
  assert.notDeepEqual(comImagem(42), []);
});

test('o JSON-LD vai para a página sem abrir brecha para fechar o script', () => {
  assert.equal(jsonLd({ name: '</script><b>' }), '{"name":"\\u003c/script>\\u003cb>"}');
});

test('a imagem que o CMS grava a partir da raiz do projeto chega ao Cartão como as relativas', () => {
  // O Astro aceita as duas formas no `image()`: relativa ao arquivo do Projeto e a partir da raiz
  // do projeto, que é como o CMS grava uma foto escolhida entre as que já estão no site.
  const raiz = pathToFileURL(`${mkdtempSync(join(tmpdir(), 'cartoes-'))}/`);
  const pasta = new URL('src/content/projetos/', raiz);
  mkdirSync(pasta, { recursive: true });
  writeFileSync(
    new URL('casa.yml', pasta),
    [
      'titulo: Casa',
      'tipo: Residencial',
      'capa: /src/assets/casa-capa.webp',
      'descricao: Uma casa.',
      'ferramentas: [Revit]',
      'local: Uberlândia · MG',
      "ano: '2026'",
      'area: 48 m²',
      'equipe: Giordanna Pereira',
      'ordem: 10',
      'galeria:',
      '  - /src/assets/casa-render.webp',
      '  - ../../assets/casa-prancha.webp',
    ].join('\n'),
  );
  const [casa] = lerProjetos(raiz);
  assert.deepEqual(
    { capa: casa?.data.capa, galeria: casa?.data.galeria },
    {
      capa: 'src/assets/casa-capa.webp',
      galeria: ['src/assets/casa-render.webp', 'src/assets/casa-prancha.webp'],
    },
  );
});

test('cada Serviço é um Service prestado por Giordanna, na área que ele atende', () => {
  for (const servico of servicos) {
    const dados = dadosDoServico(servico, site);
    assert.deepEqual(errosDeJsonLd(dados), [], servico.slug);
    assert.equal(dados.url, `https://giordannapereira.arq.br/servicos/${servico.slug}`);
    assert.equal(dados.provider['@id'], 'https://giordannapereira.arq.br/#giordanna');
  }
  const reforma = servicos.find(({ slug }) => slug === 'reforma-de-apartamento')!;
  assert.deepEqual(dadosDoServico(reforma, site).areaServed, [
    { '@type': 'City', name: 'Uberlândia, MG' },
    { '@type': 'City', name: 'Araxá, MG' },
  ]);
});
