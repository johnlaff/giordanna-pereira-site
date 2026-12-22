# giordanna-pereira-site

Portfólio de Giordanna Pereira (arquiteta e urbanista, Uberlândia/MG), no ar em https://giordannapereira.arq.br. Astro 7 estático em Cloudflare Workers: só `/api/*` roda no Worker. Ela edita o conteúdo pelo Sveltia CMS em `/admin`, que publica direto em `main`.

## Comandos

- Tipos, lint e formatação: `pnpm check` (`pnpm format` corrige)
- Unidade: `pnpm test:unit`; um arquivo: `node --test tests/unit/rotas.test.ts`
- Build: `pnpm build`. Leva segundos com `node_modules/.astro` quente; a frio são dezenas de minutos gerando imagens, então rode em segundo plano
- E2e (Playwright + axe): `pnpm test:e2e`; um arquivo: `pnpm exec playwright test tests/e2e/home.spec.ts --project=desktop`. Os dois leem `dist/`: faça o build antes
- Lighthouse: `pnpm lighthouse`, com o orçamento de `lighthouserc.yml`
- Container sem `node_modules` ou com `node -v` diferente da `.node-version`: `CLAUDE_CODE_REMOTE=true bash .claude/hooks/session-start.sh` (menos de um minuto) e ponha no `PATH` o `/opt/nvm/versions/node/v<versão>/bin` que ele instalou

Antes do PR rode `pnpm check` e `pnpm test:unit`; some `pnpm build` e `pnpm test:e2e` quando a mudança alcança o que o site serve (código, conteúdo, estilo, configuração, dependências). O CI repete tudo e acrescenta Lighthouse e audit.

## Regras

- **Objetivos**: o site serve a três que valem juntos (João, 2026-12-21): a Giordanna captar clientes, receber propostas de emprego e ter currículo e portfólio para se candidatar a vagas. Nenhuma mudança favorece um enfraquecendo os outros.
- **Conteúdo**: o schema em `src/content.schema.ts` é a verdade, e `src/admin/configuracao.ts` (o formulário do CMS) muda junto com ele. Campos em pt-BR sem acento; `descricao` é texto simples e nenhum campo aceita HTML. Campo ou imagem faltando quebra o build; `ordem` repetida, de propósito, só desempata pelo nome do arquivo, porque a Giordanna não vê uma publicação que falhou.
- **O que é da Giordanna**: capas, ordem dos Projetos e textos que ela já revisou (hero, Sobre, Depoimentos e a ordem deles) mudam só a pedido dela. Os Serviços de `src/servicos.ts` prometem um trabalho em nome dela: sem preço, e só mudam com a aprovação dela (ADR 0020). Em toda galeria, renders primeiro e pranchas por último.
- **Imagens**: as de `src/assets/` são redimensionamentos determinísticos dos originais do Drive, sem retoque, em WebP de até 7680 px (ADR 0015).
- **Rede e CSP**: o site público só fala com o próprio domínio, o Turnstile e o beacon do Web Analytics. O Astro gera a CSP, então `style` e script inline escritos à mão são bloqueados. `/admin` tem CSP própria, mais larga (ADR 0014).
- **Testes**: toda correção vem com teste. Os seams já estão combinados com o João, use-os sem pedir confirmação: a página construída (`tests/e2e/`) e os dados e funções puras (`tests/unit/`).
- **Acessibilidade**: WCAG 2.2 AA. Todo movimento novo entra com o seu bloco `@media (prefers-reduced-motion: reduce)`.
- **Segredos** ficam nas variáveis do Worker. Dependência nova ou serviço pago pede um ADR.

## Armadilhas

- Uma página nova que não é Projeto entra à mão em `src/rotas.ts` (sitemap), `src/compartilhamento/cartoes.ts` (`og:image`), `tests/e2e/rotas.ts` e, se inaugura um padrão de página, `lighthouserc.yml`. As de Projeto saem da collection.
- `src/imagens.ts` e `src/servico-de-imagem.ts` são a chave do cache de imagens do CI: qualquer edição neles, até num comentário, regera o acervo inteiro.
- `public/_headers` só alcança resposta estática. As do Worker usam `src/headers-de-seguranca.ts`, e os dois mudam juntos.
- `src/contato/mensagem.ts` e `src/contato/conversa.ts` também vão para o navegador: nada de variável do Worker neles.
- Os nomes dos jobs de `ci.yml` são os checks que o ruleset de `main` exige.

## Fluxo de trabalho

PRs curtos, com squash em `main`, que publica em Produção; cada PR ganha uma preview URL. Com o PR pronto, ligue o auto-merge e deixe o GitHub juntar quando os checks passarem. A conta da sessão tem bypass, e um merge direto entraria mesmo com o CI vermelho.

## Leia quando precisar

- `GLOSSARY.md`: os termos do domínio e as tabelas de campos do conteúdo. Para dar nome a algo, escrever texto do site ou mexer numa collection.
- `docs/adr/`: o porquê das decisões. Antes de mudar uma área que um ADR cobre; o nome do arquivo diz qual.
- `docs/esteira.md`: CI, deploy, painel da Cloudflare, e-mail, login do CMS, rulesets e Renovate.
- `docs/HANDOFF.md`, §9: defeitos já corrigidos na galeria, no carrossel, no lightbox, na grade e no hero. Antes de mexer neles. O resto do arquivo é registro histórico.
- `docs/reference/site-final.html`: o Preview aprovado. Numa mudança visual, compare a rota em 1440, 1024, 768 e 375 px. Diferenças aceitas: URLs reais, fontes self-hosted, View Transitions nativas, a CTA do WhatsApp, que fecha também cada Projeto (ADR 0019), a página de Serviços, os três Projetos na home e os dois caminhos no hero (ADR 0020).

## Agent skills

- **Issue tracker**: GitHub Issues, pela API REST (`gh api`). Veja `docs/agents/issue-tracker.md`.
- **Triage labels**: o vocabulário padrão. Veja `docs/agents/triage-labels.md`.
- **Domain docs**: single-context, `GLOSSARY.md` na raiz e ADRs em `docs/adr/`. Veja `docs/agents/domain.md`.
