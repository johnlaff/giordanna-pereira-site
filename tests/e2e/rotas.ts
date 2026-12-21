import { rotaDoServico } from '../../src/rotas.ts';
import { servicos } from '../../src/servicos.ts';
import { projetos } from './projetos.ts';

/** Uma rota que não existe: a página 404 do site, servida com status 404. */
export const rota404 = '/nao-existe';

/**
 * Rotas públicas cobertas pela suíte; cada ticket que cria página acrescenta a sua aqui.
 * As páginas de Projeto saem da própria collection: um Projeto novo, inclusive cadastrado
 * no CMS, já entra nas verificações de acessibilidade e de rede sem tocar neste arquivo. As de
 * Serviço saem de `src/servicos.ts`.
 */
export const rotas = [
  '/',
  '/projetos',
  ...projetos.map(({ rota }) => rota),
  '/servicos',
  ...servicos.map(({ slug }) => rotaDoServico(slug)),
  '/contato',
  rota404,
] as const;
