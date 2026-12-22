# Site de Giordanna Pereira

Portfólio público de uma arquiteta e urbanista: apresenta seus projetos, quem ela é, o que já disseram sobre seu trabalho e como contatá-la. Serve ao mesmo tempo para ela captar clientes, receber propostas de emprego e se candidatar a vagas, como currículo e portfólio. O conteúdo é editado por ela mesma em um CMS; o código é mantido por João.

## Language

### Portfólio

**Projeto**:
Uma obra do portfólio, com ficha técnica, descrição, capa e galeria. Tem uma página própria em `/projetos/<slug>`.
_Avoid_: obra, trabalho, case

**Tipo**:
A categoria curta de um Projeto exibida junto ao título (ex.: "Comercial", "Residencial", "Habitação de interesse social").
_Avoid_: kind, categoria, segmento

**Capa**:
A imagem que representa o Projeto no card da grade e no Cartão de compartilhamento. Pode ser uma imagem que não está na galeria; quando não é definida, é a primeira imagem da galeria. A página do Projeto não usa a Capa: ela abre com a primeira imagem da Galeria.
_Avoid_: cover, thumbnail, destaque

**Galeria**:
A lista ordenada de imagens de um Projeto. Renders vêm primeiro; pranchas, por último. As imagens entram em linhas justificadas — cada linha preenche a largura, com a mesma altura dentro dela — e nenhuma perde mais de um quarto da altura: quando preencher a largura custaria mais que isso, a linha cede altura, e se nem assim couber, ela termina antes da borda.
_Avoid_: gallery, fotos, álbum

**Texto alternativo**:
O que uma imagem da Galeria mostra, numa frase, para quem usa leitor de tela e para a busca de imagens. A Giordanna o escreve no CMS, numa lista à parte da Galeria que liga cada texto à sua imagem; a imagem sem texto é nomeada pelo título do Projeto e pela posição, e o texto de uma imagem que saiu da Galeria fica sem efeito. O retrato do Sobre também tem o seu, fixo no código. Os dados estruturados levam o Texto alternativo de cada imagem que citam.
_Avoid_: alt, legenda, descrição da imagem

**Abertura**:
A primeira imagem da Galeria quando é paisagem: ocupa a largura toda em faixa de no máximo meia largura de altura, recortada no centro. Diante de uma imagem quase quadrada, a faixa cede altura para respeitar o teto de recorte da Galeria.
_Avoid_: hero, destaque, capa da galeria

**Lightbox**:
A tela cheia que abre ao clicar numa imagem da Galeria, com zoom, navegação em loop e a legenda de posição e Projeto. É um diálogo: prende o foco enquanto está aberto e o devolve à imagem ao fechar.
_Avoid_: modal, overlay, visualizador

**Render**:
Imagem de perspectiva realista de um Projeto.
_Avoid_: perspectiva, visualização, imagem 3D

**Prancha**:
Desenho técnico ou lâmina de apresentação de um Projeto.
_Avoid_: planta, lâmina, desenho

**Ficha técnica**:
O bloco de dados objetivos de um Projeto: local, ano, área e equipe. Na página, aparece sob o título "Detalhes do projeto".
_Avoid_: ficha, detalhes, dados técnicos

**Compartilhe**:
O bloco que fecha o painel da Ficha na página de um Projeto: o rótulo e a fileira de Destinos, com o compartilhamento do próprio aparelho e o copiar link.
_Avoid_: share, social share, botões de compartilhar

**Cartão de compartilhamento**:
A imagem 1200×630 que aparece quando alguém cola o link de uma página no WhatsApp, no LinkedIn ou noutra rede (o `og:image`). Cada rota pública tem o seu, desenhado no build: o de um Projeto leva a Capa, o Tipo e o título; o de um Projeto Em breve, o desenho do estado Em breve.
_Avoid_: OG, imagem OG, thumbnail, preview

**Destino**:
Um lugar para onde o bloco Compartilhe manda a página (WhatsApp, LinkedIn, Facebook, e-mail). É uma âncora montada no build, com o título da página e a URL canônica; não se confunde com Contato, que é um canal para falar com Giordanna.
_Avoid_: rede, share target, canal

**Ferramenta**:
Software usado em um Projeto (ex.: Archicad, Enscape), listado na página do Projeto.
_Avoid_: tool, programa, skill

**Familiaridade**:
O bloco "Ferramentas" da home: o conjunto de softwares que Giordanna domina, em três níveis, do maior para o menor. Giordanna a edita no CMS. É independente das Ferramentas de cada Projeto (inclui, por exemplo, Pacote Office e AutoCAD, que nenhum Projeto lista).
_Avoid_: skills, competências, nível

**Credencial**:
Uma linha da grade de dados objetivos do bloco Sobre, na home: um rótulo curto (Formação, Atuação, Projetos, Serviços) e as linhas que ele reúne. Giordanna a edita no CMS.
_Avoid_: qualificação, dado, item

**CTA**:
O convite que fecha a home, os Serviços e a página de cada Projeto: uma frase, o botão que abre a Conversa e um segundo caminho, para a página de contato. Fala com quem quer um projeto, com quem procura parceria e com quem tem uma vaga, sem supor qual deles está lendo.
_Avoid_: chamada, call to action, banner

**Ordem**:
A posição de um Projeto na grade e na navegação anterior/próximo. Número inteiro. Giordanna não o digita: arrasta os Projetos no modo Reordenar do CMS, que numera todos de 1 em diante, e um Projeto novo entra no fim (ADR 0016). Dois Projetos com a mesma Ordem, que o CMS não gera mais, entram pelo nome do arquivo.
_Avoid_: posição, índice, peso

**Grade de projetos**:
A listagem de todos os Projetos em `/projetos`, com o primeiro em destaque.
_Avoid_: grid, lista de projetos, portfólio

### Serviços

**Serviço**:
Um tipo de trabalho que alguém pode contratar de Giordanna (ex.: Interiores, Documentação executiva), com uma frase na página `/servicos`. São os mesmos da linha "Serviços" das Credenciais, que ela edita no CMS; o texto da página é mantido por João e só muda com a aprovação dela (ADR 0020).
_Avoid_: oferta, produto, pacote, solução

### Depoimentos e contato

**Depoimento**:
Uma citação curta de alguém que trabalhou com Giordanna, com nome e papel, exibida no carrossel da home. Um Depoimento sem texto é exibido como "em breve".
_Avoid_: quote, testemunho, review

**Em breve**:
O estado de um Projeto sem imagens ou de um Depoimento sem texto: cadastrado, visível no site, aguardando conteúdo. É desenhado pelo site, nunca por uma imagem de conteúdo.
_Avoid_: placeholder, mock, rascunho

**Contato**:
Um canal público para falar com Giordanna (WhatsApp, LinkedIn, Behance, e-mail), exibido na página de contato e no rodapé. Contatos, hero e CTA são mantidos por João, não pelo CMS; do Sobre e da Familiaridade, só a moldura (título, retrato).
_Avoid_: social, rede, link

**Conversa**:
O WhatsApp aberto no número de Giordanna, com uma mensagem já escrita que diz de onde o visitante veio. Todo link de WhatsApp do site abre uma, menos o do Compartilhe, que é um Destino.
_Avoid_: chat, lead, atendimento

**Clique**:
A abertura de uma Conversa a partir de um link do site, contada com a página e o lugar do link, sem nada que identifique quem clicou (ADR 0019). Não quer dizer que a pessoa enviou a mensagem.
_Avoid_: conversão, evento, lead

**Mensagem**:
O que um visitante envia pelo formulário da página de contato (nome, e-mail, WhatsApp opcional, assunto e texto) e que chega por e-mail a Giordanna, com o visitante no `reply-to`. Não se confunde com Contato, que é o canal.
_Avoid_: lead, submissão, formulário (para o conteúdo enviado)

**Isca**:
O campo `empresa` do formulário, invisível para quem vê e para quem ouve. Só um robô o preenche, e o Worker recusa a Mensagem que o traz preenchido.
_Avoid_: honeypot (no código e nos textos em português)

**Modo do formulário**:
Se o Worker envia a Mensagem de verdade (as duas chaves presentes, em Produção ou numa versão de preview), com dublês (`CONTATO_MODO=teste`, só na suíte de testes) ou não envia nada (falta chave: falha fechado).
_Avoid_: ambiente (que aqui nomeia Preview e Produção)

### Ambientes

**Preview**:
O arquivo único aprovado que serve de referência visual e funcional para o site.
_Avoid_: protótipo, mock, site antigo

**Produção**:
O site Astro publicado em `giordannapereira.arq.br`.
_Avoid_: site novo, versão final

## Campos do Projeto

Identificadores sem acento nem cedilha; acentos só no rótulo que Giordanna vê no CMS. Nenhum campo de conteúdo aceita HTML: o que precisa virar link tem um campo de URL próprio.

| Termo          | Identificador | Rótulo no CMS |
| -------------- | ------------- | ------------- |
| Título         | `titulo`      | Título        |
| Tipo           | `tipo`        | Tipo          |
| Capa           | `capa`        | Capa          |
| Descrição      | `descricao`   | Descrição     |
| Ferramentas    | `ferramentas` | Ferramentas   |
| Local          | `local`       | Local         |
| Ano            | `ano`         | Ano           |
| Área           | `area`        | Área          |
| Equipe         | `equipe`      | Equipe        |
| Link da equipe | `equipeUrl`   | Link da equipe |
| Galeria        | `galeria`     | Galeria       |
| Texto alternativo | `textosAlternativos` | Textos alternativos |
| Ordem          | `ordem`       | —             |

A Ordem não tem campo no formulário: Giordanna a muda pelo botão Reordenar da lista do CMS,
que grava `ordem` em todos os Projetos (ADR 0016).

## Campos do Depoimento

| Termo   | Identificador | Rótulo no CMS |
| ------- | ------------- | ------------- |
| Nome    | `nome`        | Nome          |
| Papel   | `papel`       | Papel         |
| Texto   | `texto`       | Texto         |

`texto` é o único campo opcional: sem ele, o Depoimento aparece no estado Em breve. Cada
linha do `texto` é um parágrafo no card (`emParagrafos`, em `src/tipografia.ts`). O
Depoimento não tem Ordem própria como o Projeto — a posição dele não vira URL nem navegação,
só a vez de aparecer no carrossel —, e a sequência é a do nome do arquivo, daí o prefixo
numérico em `src/content/depoimentos/`. Um Depoimento criado pelo CMS nasce com a data como
prefixo (`20260923-ana`), e por isso entra depois dos que já existem, na ordem em que foram
criados.

## Campos da home no CMS

A coleção "Página inicial" do CMS tem dois arquivos em `src/content/home/`, um por bloco que
muda com a carreira de Giordanna. Hero, CTA e Contatos ficam em `src/config.ts`, fora do CMS,
por decisão (HANDOFF §12).

| Bloco         | Arquivo             | Identificador         | Rótulo no CMS |
| ------------- | ------------------- | --------------------- | ------------- |
| Sobre         | `sobre.yml`         | `paragrafos`          | Parágrafos    |
| Sobre         | `sobre.yml`         | `credenciais`         | Credenciais   |
| Credencial    | `sobre.yml`         | `rotulo`, `linhas`    | Rótulo, Linhas |
| Familiaridade | `familiaridade.yml` | `itens`               | Ferramentas   |
| Familiaridade | `familiaridade.yml` | `nome`, `nivel`       | Nome, Nível   |

Todos os campos são obrigatórios e nenhuma lista pode ficar vazia. `nivel` é 1, 2 ou 3 (1 é o de
maior familiaridade, o bloco escuro). O site mostra a Familiaridade do maior nível para o menor
e, dentro de um nível, na ordem do arquivo, então uma ferramenta nova pode entrar no fim da lista.
A última palavra de cada parágrafo do Sobre é presa à anterior pelo site, para não cair sozinha
na última linha.
