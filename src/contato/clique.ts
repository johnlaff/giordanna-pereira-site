/**
 * O que o Worker faz com o aviso de um Clique (ADR 0019): confere a forma e conta. O link vai
 * direto ao WhatsApp, e a contagem é um pedido à parte, que o visitante não espera nem vê.
 *
 * Conta a página, o lugar do link nela e o domínio em que o site foi aberto, para separar
 * Produção das versões de preview. Nada identifica quem clicou.
 */
import { HEADERS_DE_SEGURANCA } from '../headers-de-seguranca.ts';
import { lugares, type Lugar } from './conversa.ts';

export type Clique = { pagina: string; lugar: Lugar; dominio: string };

/** Quem anota cada Clique; no Worker, o Analytics Engine (ver `src/pages/api/clique.ts`). */
export type ContadorDeCliques = (clique: Clique) => void;

/** A forma de toda rota do site: minúsculas, números, hífens e barras, num tamanho razoável. */
const ROTA = /^\/[a-z0-9/-]{0,120}$/;

const lerClique = (pedido: Request): Clique | undefined => {
  const { hostname, searchParams } = new URL(pedido.url);
  const pagina = searchParams.get('pagina') ?? '';
  const lugar = lugares.find((conhecido) => conhecido === searchParams.get('lugar'));
  if (lugar === undefined || !ROTA.test(pagina)) return undefined;
  return { pagina, lugar, dominio: hostname };
};

/** Conta o Clique e responde sem conteúdo; o que não tem a forma de um clique do site é 400. */
export const receberClique = (pedido: Request, contar: ContadorDeCliques): Response => {
  const clique = lerClique(pedido);
  if (clique !== undefined)
    try {
      contar(clique);
    } catch {
      // Sem contagem desta vez; a conversa no WhatsApp não depende dela.
    }
  return new Response(null, {
    status: clique === undefined ? 400 : 204,
    headers: { 'Cache-Control': 'no-store', ...HEADERS_DE_SEGURANCA },
  });
};
