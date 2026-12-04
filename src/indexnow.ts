/**
 * O IndexNow: como o site avisa o Bing, e os outros buscadores do protocolo, de que uma página
 * mudou, em vez de esperar o rastreamento seguinte (ADR 0018). O Google não participa; para
 * ele, o sitemap continua sendo o caminho.
 *
 * O protocolo pede para avisar só o que foi criado, mudou ou saiu do ar. Por isso o aviso
 * compara o que o buscador lê de cada página antes e depois do deploy, e não o HTML inteiro:
 * todo build troca os nomes dos assets e os hashes da CSP sem que nada visível mude.
 */

/**
 * A chave do site no IndexNow. É pública por definição, e não um segredo: o buscador confere
 * que o aviso vem do dono do domínio lendo a mesma chave em `/<chave>.txt`, na raiz.
 */
export const chaveIndexNow = '145aad9782b0f932d92a57f4bea6db57';

/** Onde o site publica a chave. Na raiz, ela vale para todas as URLs do domínio. */
export const caminhoDaChave = `/${chaveIndexNow}.txt`;

/** O corpo do aviso: o domínio, a chave, onde conferi-la e as URLs que mudaram. */
export const pedidoIndexNow = (urls: readonly string[], site: URL) => ({
  host: site.host,
  key: chaveIndexNow,
  keyLocation: new URL(caminhoDaChave, site).href,
  urlList: [...urls],
});

/** Um trecho de HTML sem as marcas, só com o texto entre elas. */
const semMarcas = (html: string): string => html.replace(/<[^>]*>/g, ' ');

/**
 * O que o buscador lê de uma página: o título, a descrição, os dados estruturados, o texto e o
 * texto alternativo das imagens. Fica de fora o que muda a cada build sem mudar a página: os
 * scripts e estilos com nome de hash, a CSP, os atributos de escopo do Astro.
 */
const leituraDoBuscador = (html: string): string => {
  const metas = [...html.matchAll(/<meta\b[^>]*\sname="description"[^>]*>/g)].map(
    ([tag]) => /\scontent="([^"]*)"/.exec(tag)?.[1] ?? '',
  );
  const dadosEstruturados = [
    ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
  ].map(([, json]) => json);
  const corpo = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<img\b[^>]*\salt="([^"]*)"[^>]*>/g, ' $1 ');
  return [...metas, ...dadosEstruturados, semMarcas(corpo)].join('\n').replace(/\s+/g, ' ').trim();
};

/**
 * As URLs que o buscador precisa reler depois de um deploy: as que mudaram o que ele lê, as que
 * passaram a existir e as que saíram do sitemap. `antes` e `depois` levam cada URL do sitemap ao
 * HTML que ela servia.
 */
export const paginasMudadas = (
  antes: ReadonlyMap<string, string>,
  depois: ReadonlyMap<string, string>,
): string[] =>
  [...new Set([...antes.keys(), ...depois.keys()])].filter((url) => {
    const anterior = antes.get(url);
    const atual = depois.get(url);
    if (anterior === undefined || atual === undefined) return true;
    return leituraDoBuscador(anterior) !== leituraDoBuscador(atual);
  });
