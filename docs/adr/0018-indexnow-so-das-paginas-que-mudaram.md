# O Bing recebe pelo IndexNow só as páginas que cada deploy mudou

Em 2026-12-04, dez semanas depois do domínio no ar, o índice do Bing tinha 3 das 18 páginas do site (medido pelo `site:` do DuckDuckGo, que usa o índice dele), contra 18 de 18 no Google. O Crawler Hints da Cloudflare estava ligado desde 2026-09-26, mas ele avisa o IndexNow a partir de um cache MISS da zona, e um site servido pelos static assets do Worker não passa por esse caminho de forma previsível. O Bing alimenta também o DuckDuckGo, o Yahoo e o Copilot.

Agora o site publica a chave do IndexNow em `/<chave>.txt` (a rota `src/pages/[chave].txt.ts`, gerada da constante de `src/indexnow.ts`), e o workflow `.github/workflows/indexnow.yml` roda a cada push em `main`, inclusive os do CMS. O script `scripts/indexnow.ts` lê cada URL do sitemap no ar, espera o check do Workers Builds daquele commit terminar com sucesso, lê de novo e envia a `api.indexnow.org` só as URLs que mudaram o que o buscador lê (título, descrição, dados estruturados, texto e texto alternativo das imagens), as que entraram e as que saíram do sitemap. É o que o protocolo pede: avisar o que foi criado, mudou ou saiu, e nunca reenviar o que não mudou. Um deploy de dependências, que troca os nomes dos assets e os hashes da CSP sem mudar texto, não avisa nada.

O disparo manual do workflow, com `todas`, envia o sitemap inteiro sem esperar deploy: é o caso que o protocolo admite para a primeira vez e para uma reforma do site.

## Considered Options

- **Só o Crawler Hints**: já ligado, sem código, mas dez semanas depois o Bing tinha 3 páginas.
- **Somar o aviso ao deploy command do Workers Builds** (`npx wrangler deploy && node scripts/indexnow.ts`): avisaria no instante do deploy, mas a configuração mora no painel da Cloudflare, fora do repositório e do teste, e cada segundo pesa num build de produção que já chegou a 18 min 41 s do limite de 20 (`docs/esteira.md`).
- **Enviar todas as URLs a cada deploy**: mais simples, mas o protocolo pede para não reenviar URL que não mudou, e a maioria dos deploys deste site é de dependência, sem mudança de texto.
- **Decidir as URLs pelo diff do git**: o arquivo de um Projeto mudado não diz quais páginas mudam (a Grade, a navegação anterior/próximo, o layout de todas); comparar o site no ar mede o que o buscador de fato vai ler.

## Consequences

- A chave é pública por definição (o buscador a lê na raiz do site) e não é segredo. Trocá-la é trocar a constante; a rota acompanha.
- O Google não participa do IndexNow. Para ele, nada muda: sitemap e Search Console.
- A leitura de "antes" acontece no começo do workflow, segundos depois do push, e o Workers Builds leva minutos para publicar. Se um dia publicar antes dessa leitura, a mudança daquele push não é avisada, e o Bing a encontra pelo sitemap, como antes.
- O workflow não tem fila (`concurrency`). Numa fila, a corrida que espera leria "antes" só depois do deploy anterior, quando o do próprio push já podia estar no ar, e o GitHub descarta da fila quem espera quando outro push chega; as publicações do CMS vêm em rajadas. Sem fila, cada corrida lê "antes" logo depois do seu push, e duas corridas sobrepostas podem repetir uma URL do push anterior: repetir uma URL que mudou não faz mal, perder uma faria.
- Uma resposta do IndexNow diferente de 200 ou 202, uma URL do sitemap que não responde 200 ou uma falha da API do GitHub deixam o workflow vermelho; um build da Cloudflare que falhou ou não terminou em 45 minutos encerra o workflow sem aviso e sem erro, porque o Workers Builds já sinaliza a própria falha.
