import { expect, test, type APIRequestContext } from '@playwright/test';
import sharp from 'sharp';
import { errosDeJsonLd } from '../schema-org.ts';
import { projetos, temCapa } from './projetos.ts';
import { rota404, rotas } from './rotas.ts';

/**
 * O que o WhatsApp, o LinkedIn e o buscador leem de cada página: as tags Open Graph, o cartão
 * do Twitter/X e os dados estruturados. Os leitores de link não rodam JavaScript, então tudo
 * é conferido no HTML como o Worker o entrega.
 */

/** As rotas da suíte, menos a que existe para dar 404. */
const PUBLICAS = rotas.filter((rota) => rota !== rota404);

/** O valor de um atributo como o leitor o entende, sem os escapes do HTML. */
const desescapado = (valor: string): string =>
  valor.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"');

const meta = (html: string, chave: string): string | undefined => {
  const tag = [...html.matchAll(/<meta\b[^>]*>/g)]
    .map(([t]) => t)
    .find((t) => t.includes(`property="${chave}"`) || t.includes(`name="${chave}"`));
  const conteudo = tag === undefined ? undefined : /content="([^"]*)"/.exec(tag)?.[1];
  return conteudo === undefined ? undefined : desescapado(conteudo);
};

/** O `href` de todo `<link rel="canonical">` da página. */
const canonicais = (html: string): string[] =>
  [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)].map(
    ([tag]) => /href="([^"]*)"/.exec(tag)?.[1] ?? '',
  );

const canonical = (html: string): string | undefined => {
  const lista = canonicais(html);
  expect(lista.length, 'a página tem mais de um canonical').toBeLessThanOrEqual(1);
  return lista[0];
};

const jsonLds = (html: string): unknown[] =>
  [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map(([, j]) =>
    JSON.parse(j ?? ''),
  );

/** O texto alternativo do `<img>` cujo `src` é o arquivo dado. */
const altDoImg = (html: string, caminho: string): string | undefined => {
  const tag = [...html.matchAll(/<img\b[^>]*>/g)]
    .map(([t]) => t)
    .find((t) => t.includes(` src="${caminho}"`));
  const alt = tag === undefined ? undefined : /\salt="([^"]*)"/.exec(tag)?.[1];
  return alt === undefined ? undefined : desescapado(alt);
};

/** Os arquivos de imagem que a página mostra: o `src` e cada candidato do `srcset` de todo `<img>`. */
const imagensDaPagina = (html: string): string[] =>
  [...html.matchAll(/<img\b[^>]*>/g)].flatMap(([tag]) => [
    /\ssrc="([^"]*)"/.exec(tag)?.[1] ?? '',
    ...(/\ssrcset="([^"]*)"/.exec(tag)?.[1] ?? '')
      .split(',')
      .map((candidato) => candidato.trim().split(/\s+/)[0] ?? ''),
  ]);

/** O Texto alternativo de cada imagem da Galeria, na ordem da página. */
const textosAlternativosDaGaleria = (html: string): string[] =>
  [...html.matchAll(/<img\b[^>]*\sid="galeria-imagem-\d+"[^>]*>/g)].map(([tag]) =>
    desescapado(/\salt="([^"]*)"/.exec(tag)?.[1] ?? ''),
  );

type ImagemCitada = { contentUrl: string; caption: string };

/** Largura e altura de um JPEG, lidas do cabeçalho do quadro (marcador SOF). */
const medidasDoJpeg = (bytes: Buffer) => {
  for (let i = 2; i < bytes.length;) {
    const marcador = bytes[i + 1] ?? 0;
    if (marcador >= 0xc0 && marcador <= 0xc3)
      return { largura: bytes.readUInt16BE(i + 7), altura: bytes.readUInt16BE(i + 5) };
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  return undefined;
};

const pagina = async (request: APIRequestContext, rota: string) => {
  const resposta = await request.get(rota);
  expect(resposta.status()).toBe(200);
  return resposta.text();
};

for (const rota of PUBLICAS) {
  test(`${rota} tem título, descrição e Cartão de 1200×630 para quem compartilha`, async ({
    request,
  }) => {
    const html = await pagina(request, rota);
    const titulo = /<title>([^<]*)<\/title>/.exec(html)?.[1];
    expect(meta(html, 'og:title')).toBe(titulo);
    expect(meta(html, 'og:description')).toBe(meta(html, 'description'));
    expect(meta(html, 'og:description')?.length).toBeGreaterThan(50);
    expect(meta(html, 'og:type')).toBe('website');
    expect(meta(html, 'og:locale')).toBe('pt_BR');
    expect(meta(html, 'og:site_name')).toBe('Giordanna Pereira Arquitetura');
    expect(meta(html, 'twitter:card')).toBe('summary_large_image');

    // O endereço é o canônico, sem barra final (ADR 0007): o leitor de link segue o og:url.
    const url = new URL(meta(html, 'og:url') ?? '');
    expect(url.origin).toBe('https://giordannapereira.arq.br');
    expect(url.pathname).toBe(rota);
    // E o buscador segue o canonical, que diz o mesmo endereço.
    expect(canonical(html)).toBe(url.href);

    const imagem = new URL(meta(html, 'og:image') ?? '');
    expect(imagem.origin).toBe('https://giordannapereira.arq.br');
    expect(meta(html, 'og:image:width')).toBe('1200');
    expect(meta(html, 'og:image:height')).toBe('630');
    expect(meta(html, 'og:image:alt')).toBeTruthy();

    const cartao = await request.get(imagem.pathname);
    expect(cartao.status(), `${imagem.pathname} não existe`).toBe(200);
    expect(cartao.headers()['content-type']).toBe('image/jpeg');
    expect(medidasDoJpeg(await cartao.body())).toEqual({ largura: 1200, altura: 630 });
  });
}

// O mesmo Worker responde no domínio, no workers.dev e nas URLs de preview (subdomínios do
// workers.dev). Só o domínio pode entrar no índice do buscador; os outros pedem para ficar fora.
const HOSTS_DO_WORKERS_DEV = [
  'giordanna-pereira-site.joaoaraxaiba.workers.dev',
  '1a2b3c4d-giordanna-pereira-site.joaoaraxaiba.workers.dev',
];

for (const rota of PUBLICAS) {
  test(`${rota} fica fora do índice no workers.dev e dentro dele no domínio`, async ({
    request,
  }) => {
    const noDominio = await request.get(rota, { headers: { Host: 'giordannapereira.arq.br' } });
    expect(noDominio.headers()['x-robots-tag']).toBeUndefined();
    for (const host of HOSTS_DO_WORKERS_DEV) {
      const resposta = await request.get(rota, { headers: { Host: host } });
      expect(resposta.headers()['x-robots-tag'], host).toBe('noindex');
    }
  });
}

test('cada Projeto tem o seu Cartão, e nenhum repete o de outra página', async ({ request }) => {
  const imagens = await Promise.all(
    PUBLICAS.map(async (rota) => meta(await pagina(request, rota), 'og:image')),
  );
  expect(new Set(imagens).size).toBe(PUBLICAS.length);
});

test('a página que não existe também leva o Cartão do site', async ({ request }) => {
  const resposta = await request.get('/nao-existe');
  expect(resposta.status()).toBe(404);
  const html = await resposta.text();
  const imagem = new URL(meta(html, 'og:image') ?? '');
  expect((await request.get(imagem.pathname)).status()).toBe(200);
  // Não há endereço canônico a anunciar para uma página que não existe.
  expect(meta(html, 'og:url')).toBeUndefined();
  expect(canonicais(html)).toEqual([]);
});

test('as JPGs de Projeto do handoff saíram da pasta pública', async ({ request }) => {
  // Os Cartões do Preview eram fotografias fixas em og/<slug>.jpg; agora o de cada Projeto é
  // desenhado pelo build em og/projetos/. (Os da home e do contato mantêm o endereço.)
  for (const { slug } of projetos)
    expect((await request.get(`/og/${slug}.jpg`)).status(), slug).toBe(404);
});

for (const projeto of projetos.filter((p) => !temCapa(p))) {
  test(`o Cartão de ${projeto.slug}, sem imagem, é o desenho do estado Em breve`, async ({
    request,
  }) => {
    // O canto de cima, à direita, é onde o véu quase some: ali aparece o fundo liso e claro
    // do Em breve (#E4E8EA), e não um render, que teria luz e sombra.
    const cartao = await (await request.get(`/og/projetos/${projeto.slug}.jpg`)).body();
    const canto = await sharp(cartao)
      .extract({ left: 700, top: 40, width: 400, height: 120 })
      .greyscale()
      .png()
      .toBuffer();
    const [cinza] = (await sharp(canto).stats()).channels;
    expect(cinza?.mean).toBeGreaterThan(190);
    expect(cinza?.stdev).toBeLessThan(12);
  });
}

test('a home descreve Giordanna e o site em JSON-LD válido', async ({ request }) => {
  const html = await pagina(request, '/');
  const [perfil, website, ...outros] = jsonLds(html);
  expect(outros).toEqual([]);
  expect(errosDeJsonLd(perfil)).toEqual([]);
  expect(perfil).toMatchObject({
    '@type': 'ProfilePage',
    mainEntity: { '@type': 'Person', name: 'Giordanna Pereira' },
  });
  // O retrato citado é o arquivo que o `<img>` do Sobre mostra, com o mesmo texto alternativo.
  const retrato = (perfil as { mainEntity: { image: ImagemCitada } }).mainEntity.image;
  expect(altDoImg(html, new URL(retrato.contentUrl).pathname)).toBe(retrato.caption);
  expect(retrato.caption).toBe('Retrato de Giordanna Pereira com capacete de obra');
  expect(errosDeJsonLd(website)).toEqual([]);
  expect(website).toMatchObject({
    '@type': 'WebSite',
    name: 'Giordanna Pereira Arquitetura',
    url: 'https://giordannapereira.arq.br/',
  });
});

for (const { rota, dados } of projetos) {
  test(`${rota} se descreve como CreativeWork válido`, async ({ request }) => {
    const [obra, ...outros] = jsonLds(await pagina(request, rota));
    expect(outros).toEqual([]);
    expect(errosDeJsonLd(obra)).toEqual([]);
    expect(obra).toMatchObject({
      '@type': 'CreativeWork',
      name: dados.titulo,
      genre: dados.tipo,
      url: `https://giordannapereira.arq.br${rota}`,
    });
  });

  test(`${rota} cita as imagens que a Galeria mostra, com o texto alternativo de cada uma`, async ({
    request,
  }) => {
    const html = await pagina(request, rota);
    const [obra] = jsonLds(html) as [{ image: string | ImagemCitada[] }];
    if (dados.galeria.length === 0) {
      expect(obra.image).toBe(`https://giordannapereira.arq.br/og${rota}.jpg`);
      return;
    }
    const imagens = obra.image as ImagemCitada[];
    expect(imagens.map(({ caption }) => caption)).toEqual(textosAlternativosDaGaleria(html));
    // Cada endereço é um arquivo que a página já mostra, e não uma variante a mais no build.
    const daPagina = imagensDaPagina(html);
    for (const { contentUrl } of imagens) expect(daPagina).toContain(new URL(contentUrl).pathname);
  });
}

test('as demais páginas não inventam dados estruturados', async ({ request }) => {
  for (const rota of ['/projetos', '/contato'])
    expect(jsonLds(await pagina(request, rota))).toEqual([]);
});
