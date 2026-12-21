# Uma página por Serviço, em código, com texto que só publica com a aprovação da Giordanna

Até dezembro de 2026 o site dizia quem a Giordanna é e o que ela já projetou, mas não o que alguém pode contratar dela. Em três meses o Google trouxe zero cliques, e o hero, o Sobre e os primeiros Depoimentos falavam com um empregador, não com um cliente.

Agora `/servicos` lista os Serviços e cada um tem a sua página: interiores de apartamento novo, reforma com plano e RRT, consultoria on-line de um ambiente, e executivo e BIM para escritórios. Cada página responde a uma busca diferente, mostra os Projetos daquele tipo e fecha com a CTA, com a mensagem do WhatsApp já dizendo de que Serviço se trata. O hero e o Sobre falam com quem quer contratar, os Depoimentos sobem para antes das Ferramentas e abrem com os de clientes, e o formulário oferece os Serviços como assunto.

Os textos moram em `src/servicos.ts`, não no CMS. São promessas de trabalho feitas em nome dela, com regra de conselho profissional por trás, e cada mudança passa pela aprovação dela antes de publicar.

Duas regras do Código de Ética do CAU (Resolução 52) prendem o texto, e `tests/unit/servicos.test.ts` confere as duas: nenhuma página publica preço (5.2.3 e o guia do CAU para mídias sociais), e a reforma, que exige visita, só é oferecida em Uberlândia e Araxá (4.2.7). O que mexe em parede, tomada ou encanamento é reforma, então nenhum outro Serviço o promete.

## Considered Options

- **Uma página só, com todos os Serviços**: menos páginas para manter, mas nenhuma responde bem a uma busca, e um apartamento novo e um escritório que precisa de executivo não são o mesmo cliente.
- **Uma página por cidade**: o Google trata páginas iguais que só trocam o nome da cidade como doorway, e o texto não teria nada de verdadeiro a acrescentar.
- **Uma collection no CMS**: a Giordanna editaria sozinha, mas uma frase a mais pode virar preço publicado ou serviço que ela não faz, e o build não tem como perceber. Se ela passar a mudar os textos com frequência, vale rever.
- **`FAQPage` nos dados estruturados**: o Google deixou de mostrar esse resultado. As perguntas ficam na página, para quem lê.

## Consequences

- Quando ela deixar de oferecer um Serviço ou começar outro, o João muda `src/servicos.ts`. Rota, sitemap, Cartão de compartilhamento e dados estruturados saem dali.
- Os Projetos de exemplo são citados pelo slug. Um que ela apagar no CMS some da página sem quebrar o build nem travar a publicação dela, mas o teste de unidade e o e2e ficam vermelhos no próximo PR, até alguém trocar o exemplo em `src/servicos.ts`.
- A menção à NBR 16280 e ao RRT precisa ser relida quando a norma ou as resoluções do CAU mudarem.
