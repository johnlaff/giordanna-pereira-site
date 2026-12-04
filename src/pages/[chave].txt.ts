import type { APIRoute, GetStaticPaths } from 'astro';
import { chaveIndexNow } from '../indexnow';

/**
 * A chave do IndexNow em `/<chave>.txt`, onde o buscador a confere (ADR 0018). A rota sai da
 * constante, e não de um arquivo em `public/`, para o nome e o conteúdo nunca divergirem.
 */
export const getStaticPaths = (() => [
  { params: { chave: chaveIndexNow } },
]) satisfies GetStaticPaths;

export const GET: APIRoute = () =>
  new Response(chaveIndexNow, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
