/**
 * O endpoint que conta os cliques nos links de WhatsApp (ADR 0019). O que vale como clique está
 * em `src/contato/clique.ts`; daqui só sai a escrita no Analytics Engine, que precisa do runtime.
 */
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { receberClique } from '../../contato/clique';

export const prerender = false;

export const POST: APIRoute = ({ request }) =>
  receberClique(request, ({ pagina, lugar, dominio }) =>
    env.WHATSAPP_CLIQUES?.writeDataPoint({
      blobs: [pagina, lugar, dominio],
      indexes: ['whatsapp'],
    }),
  );
