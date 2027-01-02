# Esteira

Como o código chega a Produção: integração contínua no GitHub Actions, deploy pelo Workers Builds da Cloudflare, proteção de `main` por rulesets e atualização de dependências pelo Renovate. Decisão de fundo: ADR 0002 (o CMS publica direto em `main`).

## CI: GitHub Actions

`.github/workflows/ci.yml` roda em todo pull request e em todo push em `main`. O push direto em `main` é o caminho do Sveltia CMS: uma publicação que quebre o build fica vermelha no GitHub e notifica João; o Workers Builds não implanta um build que falhou.

| Job          | O que roda                                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| `check`      | `pnpm check` (tipos, ESLint, Prettier) e `pnpm test:unit`                                                   |
| `build`      | `pnpm build`                                                                                                |
| `e2e`        | `pnpm test:e2e`: Playwright + axe em todas as rotas, contra `dist/` servido por `wrangler dev`, e o MDN HTTP Observatory (ADR 0013) |
| `lighthouse` | `pnpm lighthouse`: Lighthouse CI com o orçamento de `lighthouserc.yml`                                      |
| `audit`      | `pnpm audit --prod --audit-level=high` e, em PR, a revisão de dependências do GitHub (`fail-on-severity: high`) |

Os nomes dos jobs são os checks exigidos pelo ruleset de `main`; `tests/unit/esteira.test.ts` falha se um job e um check divergirem.

Detalhes que não são óbvios:

- `.github/actions/setup` é a action composta que todo job do CI usa (o aviso ao IndexNow, que não instala dependência, não usa): Node de `.node-version`, pnpm do campo `packageManager`, `pnpm install --frozen-lockfile` com cache do store e, quando pedido, o Chromium completo do Playwright em cache por versão e o cache de imagens do Astro. `e2e` e `lighthouse` usam esse mesmo Chromium: um só motor de renderização para os dois gates, local e no CI.
- Cada job que precisa do site refaz o build, em vez de receber `dist/` como artefato: o `wrangler` lê `dist/client/wrangler.json` por um redirecionamento gravado em `.wrangler/deploy/config.json`, fora de `dist/`, e o artefato perderia esse arquivo e o `.assetsignore`.
- O tempo do build está nas imagens: o Astro deriva uma variante AVIF e uma WebP por largura de cada imagem dos Projetos — cerca de 1900 arquivos e 150 MB, minutos a frio no runner do GitHub contra segundos com as variantes prontas (cada Projeto novo no CMS aumenta os três números). O AVIF é 96,6% desse trabalho, e é o esforço de compressão dele que decide o custo: o ADR 0009 baixou o esforço de 4 para 3 e cortou o build a frio a menos de um terço — de doze a vinte e quatro minutos no runner antes dele, e de 17 min 04 s para 4 min 22 s na medição de acervo inteiro que sustenta o ADR (2026-09-20, quatro núcleos). Os três jobs que constroem o site restauram `node_modules/.astro/assets` pela action de setup. A chave é presa ao que decide as variantes e a nada mais, em duas partes: o prefixo é como elas são comprimidas (`src/imagens.ts`, `src/servico-de-imagem.ts`) e o sufixo é quais imagens existem (`src/assets`). A reserva cai no prefixo, então uma imagem nova aproveita o cache anterior e o build gera só o que faltar, enquanto uma mudança de compressão não encontra reserva alguma e regera o acervo. A ordem importa porque o nome do arquivo gerado não registra com que compressão ele foi feito: com a compressão no sufixo, a reserva devolveria as variantes antigas com os nomes certos e o build as daria por prontas. O resto do conteúdo fica de fora para que uma edição de texto no CMS não invalide 150 MB de imagem. Uma imagem nova custa o build cheio uma vez; o cache gravado em `main` serve os PRs seguintes. Os três jobs correm em paralelo, então na corrida a frio só o primeiro a terminar grava — os outros registram `Unable to reserve cache with key`, que é o comportamento esperado e não falha o job.
- Actions fixadas por SHA completo, com a tag em comentário. O repositório exige SHA pinning; o Renovate atualiza o SHA e o comentário juntos.
- `audit` olha o que vai para Produção (`--prod`) e, em PR, o que o PR acrescenta ao lockfile. Advisory transitivo sem correção publicada entra em `allow-ghsas` no workflow, com o motivo ao lado, e, se chegar à Produção, também em `auditConfig.ignoreGhsas` do `pnpm-workspace.yaml`, até sair a correção; advisory com correção entra como `overrides` em `pnpm-workspace.yaml`. A exceção é o `@emnapi/*`, preso na 1 pelo mesmo `overrides`: a binding wasm do rolldown pede o 2.0.0-beta, o pnpm o repassa como peer ao `@astrojs/check`, e com ele o `astro check` não carrega (medido no PR #71).
- Relatórios: `playwright-report` (artefato só em falha) e `lighthouse-report` (sempre), sete dias de retenção. Nada é enviado a serviço externo.

### Orçamento do Lighthouse

`lighthouserc.yml`: emulação mobile com throttling simulado (o perfil padrão do Lighthouse e o cenário mais lento), três rodadas por URL, mediana. Falha o job: LCP acima de 2,5 s, CLS acima de 0,1, acessibilidade abaixo de 100. Performance abaixo de 95 é aviso, não erro, porque a nota varia com a carga do runner. A lista de URLs cobre uma rota por padrão de página, no pior caso de cada um — a Galeria mais pesada, uma Galeria média e uma Galeria sem Abertura —, e não todas as páginas de Projeto: medir todas repetiria o mesmo veredito por minutos de CI. A cobertura rota a rota de acessibilidade é do `axe`, em `tests/e2e/rotas.ts`.

## Deploy: Workers Builds

O Worker `giordanna-pereira-site` está ligado ao repositório pelo Workers Builds (painel da Cloudflare, Workers & Pages → giordanna-pereira-site → Settings → Build). `main` publica em Produção; qualquer outra branch gera uma versão de preview, e a GitHub App "Cloudflare Workers and Pages" comenta a preview URL no PR e cria um check run por build.

| Campo                                   | Valor                                                             |
| --------------------------------------- | ----------------------------------------------------------------- |
| Branch de produção                      | `main`                                                            |
| Build command                           | `pnpm build`                                                      |
| Deploy command                          | `npx wrangler deploy` (padrão)                                    |
| Non-production branch deploy command    | `npx wrangler versions upload` (padrão)                           |
| Root directory                          | `/`                                                               |
| Variável de build `PNPM_VERSION`        | igual ao `packageManager` do `package.json`                       |
| Builds for non-production branches      | ligado                                                            |

`PNPM_VERSION` existe porque a imagem do Workers Builds traz pnpm 10 por padrão, e `pnpm-workspace.yaml` usa chaves que só existem do pnpm 11 em diante (`allowBuilds`): sem ela o `sharp` não roda o script de instalação e o build de imagens quebra. Node vem de `.node-version`. O `wrangler deploy` na raiz é correto porque o adapter grava o redirecionamento para `dist/client/wrangler.json`.

### Aviso ao Bing: IndexNow

`.github/workflows/indexnow.yml` roda depois de cada push em `main` (ADR 0018). O script `scripts/indexnow.ts` lê as URLs do sitemap no ar, espera o check "Workers Builds" do commit terminar com sucesso (até 45 minutos), lê de novo e envia a `api.indexnow.org` só as páginas que mudaram o que o buscador lê, mais as que entraram ou saíram do sitemap. Um deploy só de dependências não avisa nada. A chave é pública e fica em `/<chave>.txt`, gerada de `src/indexnow.ts`.

O disparo manual (Actions → IndexNow → Run workflow, com "todas") envia o sitemap inteiro na hora, sem esperar deploy: para a primeira vez e para uma reforma do site. O Google não participa do IndexNow.

O workflow não é check de PR nem está no ruleset. Fica vermelho quando o IndexNow recusa o aviso (403 chave não encontrada, 422 URL de outro domínio, 429 excesso), quando uma URL do sitemap não responde 200 ou quando a API do GitHub falha; cada pedido tem 30 s de prazo. Um build da Cloudflare que falhou encerra sem aviso e sem erro. Não há fila (`concurrency`): cada corrida lê "antes" logo depois do próprio push, e duas corridas sobrepostas podem repetir uma URL, o que não faz mal.

### O que é configuração da zona, e não do repositório

A CSP, os headers de segurança e o teste de rede estão no repositório e no CI (ADR 0005). Três
peças moram no painel da Cloudflare, na zona `giordannapereira.arq.br` (no `workers.dev` não há
zona, e por isso nenhuma delas vale lá).

- **Always Use HTTPS** (SSL/TLS → Edge Certificates): é o que redireciona `http://` para
  `https://`. O Observatory do CI não mede esse redirecionamento (ADR 0013); sem ele, a nota do
  domínio no site da MDN cai 20 pontos.
- **Rate limit das rotas do Worker** (Security → WAF → Rate limiting rules, uma regra no plano
  gratuito): se a requisição casar com `(starts_with(http.request.uri.path, "/api/"))`, contar
  por IP e, acima de **5 pedidos em 10 segundos**, **bloquear por 10 segundos** (o máximo do
  plano gratuito), com a resposta padrão, que é 429. Cobre o formulário, a contagem de cliques no
  WhatsApp e o login do CMS, as únicas rotas que invocam o Worker: o resto é estático, grátis e
  sem limite, e um pedido bloqueado aqui não chega ao Worker nem conta na franquia do plano pago
  (até 2026-10-19 a regra cobria só o `POST /api/contato`, com 3 pedidos). O formulário trata o 429 como qualquer recusa
  e mostra o e-mail alternativo (`tests/e2e/contato.spec.ts`). Verificação: seis pedidos
  seguidos para `/api/contato` na mesma conexão (`curl` com o URL repetido), o sexto com 429.
- **Web Analytics** (Analytics & Logs → Web Analytics → Add a site, com o domínio): na zona
  proxied a Cloudflare injeta o beacon sozinha, e ele reporta para `/cdn-cgi/rum` na própria
  origem, que a CSP já admite. Verificação: abrir duas ou três páginas e ver as visitas no painel.
- **Envios do formulário** (ADR 0017): o Web Analytics não conta eventos, então cada `POST
  /api/contato` grava um ponto no dataset `contato_envios` do Analytics Engine, criado na
  primeira escrita, sem cadastro no painel. `blob1` é o desfecho (`enviado` ou o motivo da
  recusa) e `blob2` o Modo (`real` ou `teste`). Consulta, pela API de SQL da conta
  (`POST /accounts/{conta}/analytics_engine/sql`, token com Account Analytics Read):
  `SELECT blob1 AS desfecho, SUM(_sample_interval) AS envios FROM contato_envios WHERE blob2 =
  'real' AND timestamp > NOW() - INTERVAL '90' DAY GROUP BY desfecho`.
- **Cliques no WhatsApp** (ADR 0019): cada clique num link de conversa grava um ponto no dataset
  `whatsapp_cliques`, também criado na primeira escrita. `blob1` é a página, `blob2` o lugar do
  link (`topo`, os ícones do hero; `inicio`, o link sob o texto dele; `convite`, `canais` ou `rodape`) e `blob3` o domínio em que o site foi aberto,
  que separa Produção das versões de preview. Consulta: `SELECT blob1 AS pagina, blob2 AS lugar,
  SUM(_sample_interval) AS cliques FROM whatsapp_cliques WHERE blob3 =
  'giordannapereira.arq.br' AND timestamp > NOW() - INTERVAL '90' DAY GROUP BY pagina, lugar`.
- **Logs do Worker** (`observability` no `wrangler.jsonc`): guardam o que o código escreve no
  console e as exceções. O log de cada pedido (`invocation_logs`) fica desligado, porque leva o IP
  de quem envia o formulário ou clica no WhatsApp (ADR 0019).

### Domínio e e-mail

`giordannapereira.arq.br` está no registro.br com a Giordanna titular e o João como contato
administrativo e técnico (ADR 0006); os servidores DNS são os da zona do João na Cloudflare, com
DNSSEC da Cloudflare (o registro DS fica no registro.br, na tela de DNS do domínio). O site é um
Custom Domain do Worker (Settings → Domains & Routes), e o `www` desvia para o domínio por uma
Redirect Rule da zona.

| Registro                    | Tipo  | Para quê                                                        |
| --------------------------- | ----- | --------------------------------------------------------------- |
| MX e SPF do domínio         | —     | Email Routing: `contato@` entrega no Gmail dela (criados por ele) |
| `resend._domainkey`         | TXT   | DKIM do Resend: assina o que sai pelo formulário e pelo Gmail     |
| `send` e `rsend`            | CNAME | Return-Path e SPF do Resend (Somente DNS, nunca com proxy)        |
| `_dmarc`                    | TXT   | `v=DMARC1; p=quarantine`; passa a `p=reject` depois de semanas limpas |

O Resend (região São Paulo, sem rastreamento de cliques) envia duas coisas: as Mensagens do
formulário, assinadas por `site@`, e as respostas da Giordanna, que o Gmail dela manda como
`contato@` pelo SMTP do Resend (`smtp.resend.com`, porta 465, usuário `resend`, senha uma chave
de API só de envio). O e-mail exibido no site é o `contato@` (`src/config.ts`); o Gmail dela não
aparece em nenhuma página, e `tests/e2e/paginas.spec.ts` falha se aparecer.

### O login do CMS

O Sveltia em `/admin` entra pelo GitHub, e o login passa pelo próprio Worker do site (ADR 0014).
Sem as duas variáveis abaixo, `/admin` abre, mas o botão de entrar mostra que o OAuth App não
está configurado. O que só o João faz, uma vez:

1. **Criar o OAuth App** (GitHub → Settings → Developer settings → OAuth Apps → New OAuth App,
   na conta dona do repositório). Nome: `Site da Giordanna`. Homepage URL: a origem onde o CMS
   abre, `https://giordannapereira.arq.br`. Authorization callback
   URL: a mesma origem com `/api/admin/retorno`. Device Flow desligado. Depois de criar, gerar
   um client secret.
2. **Cadastrar as variáveis** no Worker (Settings → Variables and Secrets), as duas do tipo
   Secret: `GITHUB_CLIENT_ID` com o Client ID e `GITHUB_CLIENT_SECRET` com o segredo. Valem no
   próximo deploy (ou no botão Deploy da própria tela).
3. **Convidar Giordanna** (repositório → Settings → Collaborators → Add people) com o papel
   **Write**, que é o que publica direto em `main` pelo bypass do ruleset. A conta dela precisa
   de autenticação em dois fatores ligada antes de aceitar o convite. Num repositório pessoal o
   GitHub não obriga isso de colaboradores: a conferência é com ela, em Settings → Password and
   authentication da conta dela.
4. **O teste de verdade**, pelo celular dela: abrir `/admin`, entrar com o GitHub, criar um
   Projeto com uma foto da galeria do celular e salvar. O commit aparece em `main`, o CI roda e
   o Workers Builds publica; o Projeto aparece em `/projetos` em alguns minutos.

O login funciona só na origem cadastrada no OAuth App: no `workers.dev` e nas URLs de preview o
CMS abre, mas não entra.

Segredos e variáveis do Worker (Resend, Turnstile, autenticador do Sveltia) ficam em Settings → Variables and Secrets do Worker, nunca no repositório nem no workflow; a lista do formulário de contato, com a chave de site do Turnstile que entra como variável de build, está no ADR 0011. O CI roda sem nenhuma delas: o formulário falha fechado num Worker e roda com dublês noutro. Rollback: Deployments → versão anterior → Rollback.

## Proteção de `main`: rulesets

Dois rulesets, versionados em `.github/rulesets/` e aplicados pela API do GitHub. São dois porque o bypass é por ruleset e o ADR 0002 pede bypass para o papel write só nas regras de PR e checks:

- `main: PR e checks`: exige pull request (zero aprovações, threads resolvidas, merge só por squash) e os cinco checks do CI. Bypass para o papel **write**, pensado para quem publica pelo CMS. Na prática ele vale também para a conta de admin do João: a API responde `current_user_can_bypass: always` para ela (conferido em 2026-09-26), e as sessões do Claude Code na web agem com essa conta. Um merge direto por ela passa mesmo com o CI vermelho. Por convenção o Claude só liga o auto-merge, que espera o ruleset ser cumprido; um merge direto pede a palavra do João. As threads de projeto do claude.ai não aplicam o `.claude/settings.json` do repositório (nem permissões, nem o gancho): quem as prepara é o script do ambiente de nuvem.
- `main: histórico`: bloqueia force push e exclusão da branch. Sem bypass para ninguém.

Aplicar ou atualizar:

```bash
gh api --method POST repos/johnlaff/giordanna-pereira-site/rulesets --input .github/rulesets/main-pr-e-checks.json
```

```bash
gh api repos/johnlaff/giordanna-pereira-site/rulesets --jq '.[] | "\(.id) \(.name)"'
```

Para alterar um ruleset existente, `--method PUT repos/johnlaff/giordanna-pereira-site/rulesets/<id>` com o mesmo arquivo. O JSON do repositório é a fonte; o painel do GitHub, o espelho.

Configurações do repositório que completam a proteção: merge só por squash, branch apagada após o merge, auto-merge habilitado (o Renovate usa), SHA pinning obrigatório para actions e alertas do Dependabot ligados (a revisão de dependências do job `audit` exige o dependency graph, que vem junto).

## Dependências: Renovate

`renovate.json`, executado pela GitHub App do Renovate instalada no repositório. Nos fins de semana (horário de Brasília), com três dias de carência após cada release. A agenda cobre o sábado e o domingo inteiros porque o Renovate hospedado roda aqui só de vez em quando: entre setembro e outubro de 2026 ele passou aos domingos de madrugada, e a janela antiga, segunda antes das 6h, nunca chegou a abrir um PR.

- patches, pins e digests de actions em um PR agrupado (`patches`), com automerge quando o CI passa;
- minors em um PR agrupado (`minors`), merge manual;
- majors em PRs individuais;
- `typescript` travado abaixo da 7 (`allowedVersions`): o `astro check` para na abertura com o compilador nativo do TypeScript 7, que ainda não publica a API que o `@astrojs/language-server` usa (medido no PR #39; acompanhamento na [discussão 1321 do roadmap do Astro](https://github.com/withastro/roadmap/discussions/1321)). A trava sai quando o suporte chegar.
- o override `miniflare>undici` de `pnpm-workspace.yaml` travado abaixo da 8 (`allowedVersions`): ele existe só para puxar os advisories do undici que o miniflare traz, e o miniflare depende do undici 7. Um major ali trocaria a dependência do miniflare por uma que ele não declara. A trava sai junto com o override, quando o miniflare publicar a correção.

`rangeStrategy: bump` mantém o `package.json` com a versão instalada, não só o lockfile. O painel de dependências é a issue "Dependency Dashboard".
