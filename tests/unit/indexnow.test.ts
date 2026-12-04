import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avisar, esperarDeploy, type Check } from '../../scripts/indexnow.ts';
import { chaveIndexNow, paginasMudadas, pedidoIndexNow } from '../../src/indexnow.ts';

const HOME = 'https://giordannapereira.arq.br/';
const MINI_CASA = 'https://giordannapereira.arq.br/projetos/mini-casa';

/** Uma página como o build a gera, com o que muda de um deploy para outro sem o texto mudar. */
const pagina = ({
  titulo = 'Mini Casa — Giordanna Pereira Arquitetura',
  descricao = 'Residência compacta com mezanino.',
  texto = 'Mini Casa Residencial Local São Paulo',
  alt = 'Mini Casa — imagem 1',
  script = '/_astro/page.cNngjUgL.js',
  imagem = '/_astro/loft-render.Baqt1a2M_Zj8vud.webp',
  hashDaCsp = 'sha256-abc',
} = {}) => `<!DOCTYPE html><html lang="pt-BR"><head>
<meta http-equiv="content-security-policy" content="script-src 'self' '${hashDaCsp}'">
<title>${titulo}</title><meta name="description" content="${descricao}">
<script type="module" src="${script}"></script><style>.a{color:red}</style></head>
<body><main><h1 data-astro-cid-x1y2>${texto}</h1>
<img src="${imagem}" alt="${alt}" width="800" height="600"></main></body></html>`;

test('um deploy que só troca os nomes dos assets não avisa o buscador', () => {
  const antes = new Map([[MINI_CASA, pagina()]]);
  const depois = new Map([
    [MINI_CASA, pagina({ script: '/_astro/page.Zx81kQ.js', hashDaCsp: 'sha256-def' })],
  ]);
  assert.deepEqual(paginasMudadas(antes, depois), []);
});

test('uma página com o texto mudado é avisada, e só ela', () => {
  const antes = new Map([
    [HOME, pagina({ titulo: 'Giordanna Pereira · Arquiteta e Urbanista' })],
    [MINI_CASA, pagina()],
  ]);
  const depois = new Map([
    [HOME, pagina({ titulo: 'Giordanna Pereira · Arquiteta e Urbanista' })],
    [MINI_CASA, pagina({ texto: 'Mini Casa Residencial Local Uberlândia' })],
  ]);
  assert.deepEqual(paginasMudadas(antes, depois), [MINI_CASA]);
});

test('uma página nova e uma que saiu do sitemap são avisadas', () => {
  // A que saiu responde 404, e é esse 404 que tira a página do índice do buscador.
  const NOVA = 'https://giordannapereira.arq.br/projetos/casa-nova';
  const antes = new Map([[MINI_CASA, pagina()]]);
  const depois = new Map([[NOVA, pagina({ texto: 'Casa Nova' })]]);
  assert.deepEqual(paginasMudadas(antes, depois).sort(), [MINI_CASA, NOVA].sort());
});

test('trocar o texto alternativo de uma imagem conta como mudança', () => {
  const antes = new Map([[MINI_CASA, pagina()]]);
  const depois = new Map([[MINI_CASA, pagina({ alt: 'Fachada da Mini Casa com mezanino' })]]);
  assert.deepEqual(paginasMudadas(antes, depois), [MINI_CASA]);
});

test('trocar a descrição da página conta como mudança', () => {
  const antes = new Map([[MINI_CASA, pagina()]]);
  const depois = new Map([[MINI_CASA, pagina({ descricao: 'Residência de 48 m² com mezanino.' })]]);
  assert.deepEqual(paginasMudadas(antes, depois), [MINI_CASA]);
});

test('a chave segue o formato do IndexNow: de 8 a 128 letras, algarismos ou hífens', () => {
  assert.match(chaveIndexNow, /^[a-zA-Z0-9-]{8,128}$/);
});

test('o pedido leva o domínio, a chave na raiz e as URLs', () => {
  const site = new URL('https://giordannapereira.arq.br');
  assert.deepEqual(pedidoIndexNow([MINI_CASA], site), {
    host: 'giordannapereira.arq.br',
    key: chaveIndexNow,
    keyLocation: `https://giordannapereira.arq.br/${chaveIndexNow}.txt`,
    urlList: [MINI_CASA],
  });
});

const WORKERS = 'Workers Builds: giordanna-pereira-site';

/** Os checks de um commit, um retrato por consulta: o último se repete daí em diante. */
const checksEmSequencia = (...respostas: Check[][]) => {
  let consultas = 0;
  return {
    consultar: async () => respostas[Math.min(consultas++, respostas.length - 1)] ?? [],
    consultas: () => consultas,
  };
};
const semEspera = { tentativas: 5, dormir: async () => {} };

test('espera o build da Cloudflare terminar para dar a publicação por feita', async () => {
  const { consultar, consultas } = checksEmSequencia(
    [{ name: 'e2e', status: 'completed', conclusion: 'success' }],
    [{ name: WORKERS, status: 'in_progress', conclusion: null }],
    [{ name: WORKERS, status: 'completed', conclusion: 'success' }],
  );
  assert.equal(await esperarDeploy(consultar, semEspera), 'publicado');
  assert.equal(consultas(), 3);
});

test('um build da Cloudflare que falhou não publicou nada', async () => {
  const { consultar } = checksEmSequencia([
    { name: WORKERS, status: 'completed', conclusion: 'failure' },
  ]);
  assert.equal(await esperarDeploy(consultar, semEspera), 'falhou');
});

test('desiste de esperar depois do limite de tentativas', async () => {
  const { consultar, consultas } = checksEmSequencia([]);
  assert.equal(await esperarDeploy(consultar, semEspera), 'esgotado');
  assert.equal(consultas(), 5);
});

/** O site no ar a cada leitura: a primeira é a de antes do deploy, a segunda a de depois. */
const leituras = (...sites: Map<string, string>[]) => {
  let vez = 0;
  return async () => sites[Math.min(vez++, sites.length - 1)] ?? new Map<string, string>();
};

/** O que `avisar` mandou ao IndexNow, e a resposta que ele dá. */
const indexNow = (status = 200) => {
  const avisos: string[][] = [];
  return { avisos, enviar: async (urls: string[]) => (avisos.push(urls), status) };
};

const naoEspera = async (): Promise<never> => {
  throw new Error('o disparo manual não espera deploy');
};

test('depois do deploy, o IndexNow recebe só as páginas que mudaram', async () => {
  const { avisos, enviar } = indexNow();
  const ok = await avisar({
    todas: false,
    lerSite: leituras(
      new Map([
        [HOME, pagina({ texto: 'Início' })],
        [MINI_CASA, pagina()],
      ]),
      new Map([
        [HOME, pagina({ texto: 'Início' })],
        [MINI_CASA, pagina({ alt: 'Fachada de tijolo aparente' })],
      ]),
    ),
    esperarPublicacao: async () => 'publicado',
    enviar,
    registrar: () => {},
  });
  assert.deepEqual(avisos, [[MINI_CASA]]);
  assert.equal(ok, true);
});

test('um deploy que falhou ou não terminou não avisa nada, e não é erro do aviso', async () => {
  for (const desfecho of ['falhou', 'esgotado'] as const) {
    const { avisos, enviar } = indexNow();
    const ok = await avisar({
      todas: false,
      lerSite: leituras(new Map([[MINI_CASA, pagina()]])),
      esperarPublicacao: async () => desfecho,
      enviar,
      registrar: () => {},
    });
    assert.deepEqual(avisos, [], desfecho);
    assert.equal(ok, true, desfecho);
  }
});

test('um deploy que não mudou o que o buscador lê não envia aviso', async () => {
  const { avisos, enviar } = indexNow();
  await avisar({
    todas: false,
    lerSite: leituras(
      new Map([[MINI_CASA, pagina()]]),
      new Map([[MINI_CASA, pagina({ script: '/_astro/page.Zx81kQ.js' })]]),
    ),
    esperarPublicacao: async () => 'publicado',
    enviar,
    registrar: () => {},
  });
  assert.deepEqual(avisos, []);
});

test('o disparo manual avisa todas as URLs do sitemap, sem esperar deploy', async () => {
  const { avisos, enviar } = indexNow();
  await avisar({
    todas: true,
    lerSite: leituras(
      new Map([
        [HOME, pagina()],
        [MINI_CASA, pagina()],
      ]),
    ),
    esperarPublicacao: naoEspera,
    enviar,
    registrar: () => {},
  });
  assert.deepEqual(avisos, [[HOME, MINI_CASA]]);
});

test('o aviso só dá certo com 200 ou 202 do IndexNow', async () => {
  for (const [status, esperado] of [
    [200, true],
    [202, true],
    [403, false],
    [422, false],
    [429, false],
  ] as const) {
    const { enviar } = indexNow(status);
    const ok = await avisar({
      todas: true,
      lerSite: leituras(new Map([[MINI_CASA, pagina()]])),
      esperarPublicacao: naoEspera,
      enviar,
      registrar: () => {},
    });
    assert.equal(ok, esperado, `resposta ${status}`);
  }
});
