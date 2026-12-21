/**
 * A Conversa no WhatsApp: o link que a abre com a mensagem pronta e o aviso de Clique que o
 * navegador manda ao Worker (ADR 0019). É a parte que o navegador também carrega, e por isso
 * fica fora do `config.ts`; o que o Worker faz com o aviso está em `clique.ts`.
 */

/** Como começa todo link de conversa com Giordanna: o número dela, com o país e o DDD. */
export const inicioDaConversa = 'https://wa.me/5534999461403';

/**
 * O link que abre uma conversa com Giordanna com a mensagem já escrita, para o visitante só
 * enviar. A mensagem diz de onde ele veio: ela sabe do que se trata antes de perguntar.
 */
export const conversaNoWhatsApp = (mensagem: string): string =>
  `${inicioDaConversa}?text=${encodeURIComponent(mensagem)}`;

/** Onde um link de conversa mora na página: é o que o `data-lugar` do bloco diz. */
export const lugares = ['topo', 'inicio', 'convite', 'canais', 'rodape'] as const;
export type Lugar = (typeof lugares)[number];

/** O endpoint que recebe o aviso. */
const ROTA_DO_CLIQUE = '/api/clique';

/** O aviso de um Clique. Os dados vão na URL, e o pedido não tem corpo a ler. */
export const avisoDeClique = (pagina: string, lugar: string): string =>
  `${ROTA_DO_CLIQUE}?${new URLSearchParams({ pagina, lugar }).toString()}`;
