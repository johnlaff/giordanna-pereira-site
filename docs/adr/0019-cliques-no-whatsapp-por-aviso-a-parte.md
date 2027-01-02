# Os cliques no WhatsApp contam por um aviso à parte, e o link continua direto

Em 2026-12-21, três meses depois do lançamento, o formulário tinha zero envios e ninguém sabia dizer se alguém tinha chamado a Giordanna pelo WhatsApp, o canal mais provável de um cliente no Brasil. O Web Analytics não conta eventos (ADR 0017), e o `wa.me` não diz nada a quem o linka.

Agora todo link de WhatsApp do site abre a conversa com a mensagem já escrita, a CTA convida para conversar na home, nos Serviços e no fim de cada Projeto (o Preview só tinha a da home, que levava à Grade; mudança escolhida pelo João, com uma frase que serve a cliente, escritório e quem tem uma vaga), e o clique manda um `sendBeacon` a `POST /api/clique`, que grava um ponto no dataset `whatsapp_cliques` do Analytics Engine: a página, o lugar do link nela (`topo`, `inicio`, `convite`, `canais` ou `rodape`) e o domínio em que o site foi aberto. Não há cookie, identificador nem IP no ponto, e o log por pedido do Worker (`invocation_logs`), que guardaria o IP por alguns dias, ficou desligado. O link é um `<a>` comum para o `wa.me`: se o Worker, o JavaScript ou o dataset falharem, a conversa abre do mesmo jeito e só a contagem se perde.

O endpoint recusa pedido de outro site (o `checkOrigin` do Astro) e o que não tem a forma de uma rota e de um lugar conhecidos. O "WhatsApp" do bloco Compartilhe manda a página a outra pessoa e não entra na conta.

## Considered Options

- **Um desvio pelo Worker** (`/api/whatsapp`, que conta e redireciona ao `wa.me`): contaria sem JavaScript, mas o contato passaria a depender do Worker, o prefetch do Astro contaria quem só passou o mouse, e todo robô que segue link também.
- **Contar pelos logs da zona**: o clique num domínio de fora não passa pela Cloudflare.
- **Um serviço de analytics de terceiros**: domínio externo na CSP e, em geral, cookie, contra a regra do site.

## Consequences

- O número é de cliques, não de conversas: quem abre o WhatsApp pode não enviar. Quantas viraram conversa, só a Giordanna sabe.
- As versões de preview gravam no mesmo dataset, com o domínio delas; a consulta filtra pelo domínio (`docs/esteira.md`). Os cliques do João e da Giordanna em Produção também contam.
- Quem bloqueia JavaScript ou `sendBeacon` não conta. É o lado certo do erro: a conversa vem antes da medida.
- Os pontos ficam 3 meses, como os do formulário.
