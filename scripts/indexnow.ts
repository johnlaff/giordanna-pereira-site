/**
 * Avisa o IndexNow das páginas que um deploy de produção mudou (ADR 0018). Roda no workflow
 * `indexnow.yml`, a cada push em `main`, inclusive os do CMS.
 *
 * O deploy não sai do GitHub: é o Workers Builds da Cloudflare que publica, minutos depois do
 * push. Então o script lê o site no ar logo que começa, espera o check do Workers Builds do
 * commit terminar e lê de novo; o que mudou entre as duas leituras é o que vai para o aviso.
 *
 * Com `INDEXNOW_TODAS=true` (o disparo manual do workflow), avisa todas as URLs do sitemap sem
 * esperar deploy: é o caso que o protocolo admite para a primeira vez e para uma reforma do
 * site inteiro.
 */
import { setTimeout as esperar } from 'node:timers/promises';
import { site as dadosDoSite } from '../src/config.ts';
import { paginasMudadas, pedidoIndexNow } from '../src/indexnow.ts';
import { urlsDoSitemap } from '../src/rotas.ts';

/** Um check de um commit, como a API do GitHub o descreve. */
export type Check = { name: string; status: string; conclusion: string | null };

type Desfecho = 'publicado' | 'falhou' | 'esgotado';

/**
 * Espera o check do Workers Builds terminar. Até lá ele pode nem existir no commit, ou estar
 * em andamento; o build de produção pode levar mais de meia hora entre fila e geração das
 * imagens.
 */
export const esperarDeploy = async (
  consultar: () => Promise<readonly Check[]>,
  { tentativas, dormir }: { tentativas: number; dormir: () => Promise<unknown> },
): Promise<Desfecho> => {
  for (let tentativa = 1; tentativa <= tentativas; tentativa++) {
    const build = (await consultar()).find(({ name }) => name.startsWith('Workers Builds'));
    if (build?.status === 'completed')
      return build.conclusion === 'success' ? 'publicado' : 'falhou';
    if (tentativa < tentativas) await dormir();
  }
  return 'esgotado';
};

/** O que o aviso faz fora dele: ler o site, esperar a publicação, falar com o IndexNow. */
type Dependencias = {
  /** Avisar o sitemap inteiro, sem esperar deploy (o disparo manual). */
  todas: boolean;
  /** Cada URL do sitemap no ar, com o HTML que ela serve agora. */
  lerSite: () => Promise<Map<string, string>>;
  esperarPublicacao: () => Promise<Desfecho>;
  /** Envia o aviso e devolve o status HTTP da resposta. */
  enviar: (urls: string[]) => Promise<number>;
  registrar: (linha: string) => void;
};

/**
 * O aviso inteiro, da leitura de "antes" à resposta do IndexNow. Devolve se ele terminou bem:
 * um deploy que falhou não é falha do aviso, porque o Workers Builds já sinaliza a dele; uma
 * resposta do IndexNow diferente de 200 (recebido) ou 202 (recebido, chave em conferência) é.
 */
export const avisar = async ({
  todas,
  lerSite,
  esperarPublicacao,
  enviar,
  registrar,
}: Dependencias): Promise<boolean> => {
  const antes = await lerSite();
  let urls: string[];
  if (todas) {
    urls = [...antes.keys()];
  } else {
    const desfecho = await esperarPublicacao();
    if (desfecho !== 'publicado') {
      registrar(
        desfecho === 'falhou'
          ? 'O Workers Builds falhou: nada foi publicado, nada a avisar.'
          : 'O Workers Builds não terminou no tempo de espera: nada a avisar.',
      );
      return true;
    }
    urls = paginasMudadas(antes, await lerSite());
  }

  if (urls.length === 0) {
    registrar('Nenhuma página mudou o que o buscador lê: nada a avisar.');
    return true;
  }
  const status = await enviar(urls);
  registrar(`IndexNow respondeu ${status} para ${urls.length} URL(s):`);
  for (const url of urls) registrar(`  ${url}`);
  return status === 200 || status === 202;
};

const site = new URL(dadosDoSite.url);
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const AGENTE = 'giordanna-pereira-site/indexnow (GitHub Actions)';
/** Nenhum pedido pode prender o workflow até o limite do job. */
const PRAZO = () => AbortSignal.timeout(30_000);

/** Lê o HTML de uma URL do site; uma URL do sitemap que não responde 200 é erro do site. */
const ler = async (url: string): Promise<string> => {
  const resposta = await fetch(url, { headers: { 'user-agent': AGENTE }, signal: PRAZO() });
  if (!resposta.ok) throw new Error(`${url} respondeu ${resposta.status}`);
  return resposta.text();
};

const lerSite = async (): Promise<Map<string, string>> => {
  const urls = urlsDoSitemap(await ler(new URL('/sitemap.xml', site).href));
  return new Map(await Promise.all(urls.map(async (url) => [url, await ler(url)] as const)));
};

/** Os checks do commit deste push, pela API do GitHub. */
const checksDoCommit = async (): Promise<Check[]> => {
  const { GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_TOKEN } = process.env;
  const resposta = await fetch(
    `https://api.github.com/repos/${GITHUB_REPOSITORY}/commits/${GITHUB_SHA}/check-runs?per_page=100`,
    {
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${GITHUB_TOKEN}`,
        'user-agent': AGENTE,
      },
      signal: PRAZO(),
    },
  );
  if (!resposta.ok) throw new Error(`a API do GitHub respondeu ${resposta.status}`);
  const { check_runs: checks } = (await resposta.json()) as { check_runs: Check[] };
  return checks;
};

const esperarPublicacao = async (): Promise<Desfecho> => {
  // 90 consultas a cada 30 s: 45 minutos, mais que fila e build somados no pior caso medido.
  const desfecho = await esperarDeploy(checksDoCommit, {
    tentativas: 90,
    dormir: () => esperar(30_000),
  });
  // O check fecha quando o `wrangler deploy` termina; a pausa dá à versão nova o tempo de
  // chegar à borda que vai responder a segunda leitura.
  if (desfecho === 'publicado') await esperar(30_000);
  return desfecho;
};

const enviar = async (urls: string[]): Promise<number> => {
  const resposta = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8', 'user-agent': AGENTE },
    body: JSON.stringify(pedidoIndexNow(urls, site)),
    signal: PRAZO(),
  });
  // 403 é chave não encontrada, 422 URL de outro domínio, 429 excesso: o corpo diz qual.
  if (resposta.status !== 200 && resposta.status !== 202) console.error(await resposta.text());
  return resposta.status;
};

if (import.meta.main) {
  const ok = await avisar({
    todas: process.env['INDEXNOW_TODAS'] === 'true',
    lerSite,
    esperarPublicacao,
    enviar,
    registrar: (linha) => console.log(linha),
  });
  if (!ok) process.exitCode = 1;
}
