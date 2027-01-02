# Os Serviços em uma página só, e a home continua sendo o portfólio

O site tem três objetivos que valem juntos (João, 2026-12-21): a Giordanna captar clientes, receber propostas de emprego e usar o site como currículo e portfólio ao se candidatar a vagas. Até dezembro de 2026 ele servia bem aos dois últimos, mas um cliente não achava em lugar nenhum o que podia contratar, fora uma linha das Credenciais; e a home, que é o link que ela manda, não mostrava nenhum Projeto além do render do hero.

Agora a home mostra, depois do Sobre, os três Projetos que abrem a Ordem, e o hero ganha dois caminhos: os projetos primeiro, a Conversa ao lado. Os textos que ela já revisou, a sequência das seções e a dos Depoimentos ficam como estavam. Os Serviços moram em `/servicos`, com os sete que ela mesma lista nas Credenciais, uma frase para cada, separados por quem os procura (quem vai usar o espaço, e escritórios e construtoras), com Projetos que mostram cada grupo.

O texto fica em `src/servicos.ts`, não no CMS. São promessas de trabalho feitas em nome dela, com regra de conselho profissional por trás: nenhum preço publicado (Código de Ética do CAU, 5.2.3) e nada que exija visita oferecido a distância (4.2.7). `tests/unit/servicos.test.ts` confere as duas, e cada mudança passa pela aprovação dela.

## Considered Options

- **Uma página por Serviço, com etapas, entregas e perguntas, e a home voltada a quem contrata**: foi a primeira versão (PR #108, commit 1201c14). Uma página por Serviço é o que a prática de busca local recomenda, e pode voltar quando ela tiver casos para contar em cada uma. Hoje a procura local por arquiteta no Google é quase nula, e o texto descrevia em nome dela um jeito de trabalhar que ela não tinha contado, e a home deixava de servir a quem quer contratá-la para uma vaga.
- **Páginas separadas para cliente e para recrutador**: os dois querem ver a mesma coisa primeiro, os Projetos, e a escolha de um caminho na entrada só atrasaria isso.
- **Os Serviços na home**: a primeira coisa sob o hero seria o que ela vende, e não o que ela já fez.
- **Uma collection no CMS**: a Giordanna editaria sozinha, mas uma frase a mais pode virar preço publicado ou serviço que ela não faz, e o build não tem como perceber.

## Consequences

- Quem quiser mudar a home confere a mudança com os olhos dos três visitantes: cliente, escritório e recrutador.
- Se ela mudar a linha "Serviços" das Credenciais no CMS, o João muda `src/servicos.ts` junto.
- Os Projetos de exemplo são citados pelo slug. Um que ela apagar no CMS some da página sem quebrar o build nem travar a publicação dela, mas o CI fica vermelho até alguém trocar o exemplo em `src/servicos.ts`. A sequência deles na página é a do CMS.
