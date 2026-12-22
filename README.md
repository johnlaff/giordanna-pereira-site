# giordanna-pereira-site

Portfólio de [Giordanna Pereira](https://giordannapereira.arq.br), arquiteta e urbanista em Uberlândia/MG. Site estático em [Astro](https://astro.build) hospedado em Cloudflare Workers, com rotas on-demand só em `/api/*` (formulário de contato, contagem de cliques no WhatsApp e login do CMS) e Sveltia CMS em `/admin`.

## Requisitos

- Node 26 LTS (`.node-version`)
- pnpm na versão do `packageManager` do `package.json` (`corepack enable` resolve)

## Comandos

| Comando          | O que faz                                                                    |
| ---------------- | ---------------------------------------------------------------------------- |
| `pnpm install`   | instala as dependências pelo lockfile                                        |
| `pnpm dev`       | servidor de desenvolvimento do Astro                                         |
| `pnpm check`     | `astro check` (tipos) + ESLint + Prettier em modo verificação                |
| `pnpm format`    | Prettier em modo escrita                                                     |
| `pnpm build`     | build de produção em `dist/` (`dist/client/` são os assets estáticos)        |
| `pnpm preview`   | serve o build no runtime do Cloudflare (workerd)                             |
| `pnpm test`      | build → testes unitários (Node) → Playwright + axe contra o Worker local     |
| `pnpm test:unit` | só o runner de testes do Node (`tests/unit/**/*.test.ts`)                    |
| `pnpm test:e2e`  | só o Playwright; sobe `wrangler dev` sobre `dist/` sozinho                   |
| `pnpm test:ui`   | Playwright com interface, para depurar                                       |
| `pnpm lighthouse` | Lighthouse CI contra o Worker local, com o orçamento de `lighthouserc.yml`  |

## Estrutura

```
src/
  content/             o que a Giordanna edita no CMS: Projetos, Depoimentos, Sobre e Familiaridade
  config.ts            o que fica fora do CMS: marca, Contatos e textos das páginas
  pages/               as páginas, os endpoints e o /admin
  components/          os blocos das páginas; layouts/ e styles/ são a casca e os tokens
  contato/             o formulário e a contagem de cliques, do lado do Worker
  compartilhamento/    os Cartões de compartilhamento e os dados estruturados
  admin/               a configuração do Sveltia e o login pelo GitHub
  assets/              imagens dos Projetos em WebP, de onde o build tira as variantes
tests/                 e2e/ (Playwright + axe) e unit/ (runner do Node)
docs/                  ADRs, esteira (CI, deploy, rulesets, Renovate), registro histórico e config dos agentes
.claude/               o script que prepara um container do Claude Code e as configurações dele
```

Cada módulo explica no próprio cabeçalho o que decide e por quê.

## Testes

Dois seams:

1. **Página**: Playwright abre cada rota de `tests/e2e/rotas.ts` no site construído, servido por `wrangler dev` (o mesmo runtime de produção), e roda axe-core com as tags WCAG 2.2 AA e best-practice. Também afirma que nenhuma requisição sai para um domínio fora da lista do ADR 0005.
2. **Dados**: o runner de testes do Node valida a configuração, o schema das collections e as funções puras.

## Esteira

Todo PR roda `check`, `build`, `e2e`, `lighthouse` e `audit` no GitHub Actions e ganha uma preview URL do Workers Builds; o merge em `main` publica. `main` só aceita PR com os cinco checks verdes, e nunca force push. Detalhes, valores do painel da Cloudflare e como aplicar os rulesets: [`docs/esteira.md`](docs/esteira.md).

## Regras

- Nenhum segredo no repositório: chaves ficam em variáveis do Worker.
- Nenhuma requisição a domínio externo além do Turnstile e do Web Analytics (ADR 0005); fontes são baixadas no build e servidas de `/_astro/fonts/`.
- Toda correção vem com teste. Nada entra em `main` com `pnpm check` ou `pnpm test` vermelho.
- Decisões estruturais ficam em `docs/adr/`; vocabulário em `GLOSSARY.md`.
