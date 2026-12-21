/**
 * Os Serviços que Giordanna oferece: o que cada página de `/servicos` diz, na ordem em que o
 * site os lista. Cada um responde a uma busca e a um cliente diferentes, e por isso tem a sua
 * página, com o seu projeto de exemplo e as suas perguntas (ADR 0020).
 *
 * Mora em código, como o hero e a CTA: é texto que promete um trabalho em nome dela, e só muda
 * com a aprovação dela. Duas regras do CAU valem para tudo aqui: nenhum preço é publicado
 * (Código de Ética, 5.2.3), e serviço que exige ir ao local não é oferecido só a distância
 * (4.2.7). Por isso tudo o que mexe em parede, tomada ou encanamento está na reforma, e só nela.
 *
 * O módulo é texto puro, sem o runtime do Astro, para os testes de unidade e as rotas o lerem.
 */

import { pessoa } from './config.ts';

/** Uma dúvida de cliente e a resposta, com um link opcional para a fonte ou para outra página. */
export type Pergunta = {
  pergunta: string;
  resposta: string;
  link?: { rotulo: string; href: string };
};

export type Servico = {
  /** O fim do endereço da página: `/servicos/<slug>`. */
  slug: string;
  /** Como o Serviço se chama: o h1 da página e o nome na lista. */
  nome: string;
  /** O título da aba e do resultado de busca, com as palavras de quem procura. */
  titulo: string;
  /** A descrição que o buscador mostra sob o título. */
  descricao: string;
  /** O Serviço em uma linha, para a lista e para o Cartão de compartilhamento. */
  resumo: string;
  /** Onde ela atende neste Serviço, e se em pessoa ou a distância. */
  atendimento: string;
  /** As áreas atendidas, para os dados estruturados: cidades, ou o país inteiro. */
  areas: readonly string[] | 'Brasil';
  /** O que o cliente ganha, em duas ou três frases: é o trecho que uma busca costuma citar. */
  apresentacao: string;
  paraQuem: readonly string[];
  etapas: readonly { titulo: string; texto: string }[];
  entrega: readonly string[];
  perguntas: readonly Pergunta[];
  /** Os Projetos do portfólio que mostram este Serviço, pelo slug; um que saiu do CMS é pulado. */
  projetos: readonly string[];
  /** O que o visitante diz a Giordanna no WhatsApp, a partir desta página. */
  mensagem: string;
};

export const servicos: readonly Servico[] = [
  {
    slug: 'interiores-de-apartamento',
    nome: 'Interiores de apartamento novo',
    titulo: 'Projeto de interiores de apartamento em Uberlândia',
    descricao:
      'Projeto de interiores para apartamento novo em Uberlândia: layout, imagens em 3D e desenho da marcenaria, de preferência antes da entrega das chaves.',
    resumo: 'Layout, imagens em 3D e desenho da marcenaria, de preferência antes das chaves.',
    atendimento: 'Uberlândia e Araxá, com visita. Outras cidades, a distância.',
    areas: 'Brasil',
    apresentacao:
      'Você decide onde fica cada móvel e cada armário antes de comprar. Eu desenho o apartamento inteiro ou só os ambientes que você quer fazer primeiro, e você pede orçamento à marcenaria com as medidas na mão.',
    paraQuem: [
      'Comprou na planta e recebe as chaves nos próximos meses.',
      'Já recebeu o apartamento, e ele veio só com o básico.',
      'Quer móveis sob medida e precisa de um desenho que qualquer marcenaria consiga orçar.',
    ],
    etapas: [
      {
        titulo: 'Conversa',
        texto: 'Você me conta a rotina da casa e manda a planta e as referências que já guardou.',
      },
      {
        titulo: 'Layout',
        texto:
          'Desenho a posição dos móveis e a circulação, e ajustamos juntos até funcionar para você.',
      },
      {
        titulo: 'Imagens em 3D',
        texto: 'Você vê os ambientes com materiais, cores e iluminação antes de comprar.',
      },
      {
        titulo: 'Detalhamento',
        texto: 'Entrego os desenhos com medidas para a marcenaria e a marmoraria orçarem.',
      },
    ],
    entrega: [
      'Planta de layout com medidas',
      'Imagens em 3D dos ambientes',
      'Desenho da marcenaria e das bancadas',
      'Cores, materiais e luminárias',
    ],
    perguntas: [
      {
        pergunta: 'Quando devo começar o projeto?',
        resposta:
          'De preferência alguns meses antes das chaves. A marcenaria sob medida leva tempo para ser fabricada, e ela só começa com o desenho pronto. Se você já recebeu o apartamento, dá para começar agora.',
      },
      {
        pergunta: 'Preciso fazer o apartamento inteiro de uma vez?',
        resposta:
          'Não. Dá para começar pela sala e pela cozinha e deixar os quartos para depois. Eu já desenho pensando nessa ordem, para uma etapa não atrapalhar a outra.',
      },
      {
        pergunta: 'E se eu quiser mudar tomada ou parede no apartamento novo?',
        resposta:
          'Aí é reforma, que eu faço em Uberlândia e Araxá, com visita. O condomínio pede um plano e um responsável técnico antes da obra, e a mudança pode mexer na garantia da construtora.',
        link: {
          rotulo: 'Ver reforma com plano e RRT',
          href: '/servicos/reforma-de-apartamento',
        },
      },
      {
        pergunta: 'Quanto custa?',
        resposta:
          'Depende da área, de quantos ambientes entram e do nível de detalhe. Me mande a planta e eu respondo com uma proposta por escrito, com o valor, o prazo e o que está incluso.',
      },
    ],
    projetos: ['entre-tons', 'quarto-essencia-serena', 'quarto-bosque-encantado'],
    mensagem:
      'Oi, Giordanna! Vi no seu site a página de interiores de apartamento novo e quero uma proposta.',
  },
  {
    slug: 'reforma-de-apartamento',
    nome: 'Reforma de apartamento com plano e RRT',
    titulo: 'Reforma de apartamento em Uberlândia, com plano e RRT',
    descricao:
      'Projeto de reforma de apartamento em Uberlândia e Araxá, com o plano que o síndico pede (NBR 16280) e o registro de responsabilidade técnica no CAU.',
    resumo: 'O projeto, o plano que o síndico pede e o registro de responsabilidade técnica.',
    atendimento: 'Uberlândia e Araxá, com visita.',
    areas: pessoa.cidadesDeAtuacao,
    apresentacao:
      'Antes de você quebrar uma parede em condomínio, o síndico precisa receber o plano da reforma e saber quem responde pelo projeto e pela obra. Eu faço o projeto, monto esse plano e registro no CAU a responsabilidade técnica pelo projeto, o RRT.',
    paraQuem: [
      'Vai tirar ou levantar uma parede, mesmo de drywall.',
      'Quer mudar tomada ou ponto de água, ou rebaixar o gesso.',
      'Já tem quem faça a obra, e o condomínio pediu projeto, plano e responsável técnico.',
    ],
    etapas: [
      {
        titulo: 'Visita e proposta',
        texto: 'Conheço o apartamento, vejo o que pode ser mexido e mando a proposta por escrito.',
      },
      {
        titulo: 'Medição e projeto',
        texto:
          'Com o contrato assinado, meço tudo, leio as regras do condomínio e desenho a mudança com você.',
      },
      {
        titulo: 'Plano de reforma',
        texto:
          'Reúno o que a norma pede: o que vai ser feito, o cronograma, quem vai trabalhar, o barulho previsto e o descarte do entulho.',
      },
      {
        titulo: 'Entrega ao síndico',
        texto:
          'Você entrega o plano, o projeto e os registros de quem responde pelo projeto e pela obra. Ela começa depois da aprovação.',
      },
    ],
    entrega: [
      'Planta do que sai, do que fica e do que entra',
      'Projeto com pontos elétricos, revestimentos e gesso',
      'Imagens em 3D dos ambientes',
      'Plano de reforma conforme a NBR 16280',
      'RRT do projeto, registrado no CAU',
      'Desenho da marcenaria, se ela entrar na reforma',
    ],
    perguntas: [
      {
        pergunta: 'Que reforma precisa de arquiteto ou engenheiro?',
        resposta:
          'A que muda parede, mesmo de drywall, gesso, instalação elétrica ou hidráulica, estrutura ou o fechamento da sacada. Pintar, trocar luminária sem mexer na fiação e trocar piso sem martelete contam como manutenção. O condomínio pode ter regras próprias, então vale perguntar antes.',
        link: {
          rotulo: 'Cartilha do CAU/RS sobre obras em condomínio (PDF)',
          href: 'https://caurs.gov.br/wp-content/uploads/2025/07/CAURS-Fiscalizacao-Condominio.pdf',
        },
      },
      {
        pergunta: 'O que é o RRT?',
        resposta:
          'É o Registro de Responsabilidade Técnica, o documento em que o arquiteto assume no CAU a responsabilidade por um trabalho. O do engenheiro é a ART, no CREA.',
      },
      {
        pergunta: 'Você também acompanha a obra?',
        resposta:
          'O projeto e a execução da obra têm registros separados, e o condomínio pede os dois. A proposta diz por escrito qual deles eu assumo, e a obra só começa com os dois resolvidos.',
      },
      {
        pergunta: 'E se a reforma mexer na estrutura do prédio?',
        resposta:
          'Aí entra também um engenheiro, com o cálculo e a ART dele. Eu aviso já na visita, antes de você fechar qualquer coisa.',
      },
      {
        pergunta: 'Quanto custa e quanto demora?',
        resposta:
          'Depende do tamanho da reforma e de quantos projetos ela envolve. Depois da visita eu mando uma proposta por escrito, com o valor, o prazo e o que está incluso.',
      },
    ],
    projetos: [
      'entre-tons',
      'suite-premium-incanto-residence-club',
      'trattoria-incanto-residence-club',
    ],
    mensagem:
      'Oi, Giordanna! Vi no seu site a página de reforma com plano e RRT e quero uma proposta.',
  },
  {
    slug: 'consultoria-on-line',
    nome: 'Consultoria on-line de um ambiente',
    titulo: 'Consultoria de interiores on-line para um ambiente',
    descricao:
      'Consultoria on-line com arquiteta para resolver um ambiente: layout, móveis, cores e materiais para você executar no seu ritmo. Para todo o Brasil.',
    resumo: 'Um cômodo resolvido por vídeo, com layout, cores e móveis para você montar.',
    atendimento: 'Todo o Brasil, por vídeo.',
    areas: 'Brasil',
    apresentacao:
      'Para a sala que não encaixa, o quarto que vai virar escritório ou a varanda sem uso. A gente conversa por vídeo, eu estudo as medidas e as fotos que você mandar e devolvo um plano para você comprar e montar no seu ritmo.',
    paraQuem: [
      'Quer resolver um ambiente só, sem obra.',
      'Vai comprar móveis e tem medo de errar a medida.',
      'Mora longe de Uberlândia.',
    ],
    etapas: [
      {
        titulo: 'Fotos e medidas',
        texto:
          'Você manda fotos, as medidas do ambiente e o que te incomoda nele. Eu explico como medir.',
      },
      {
        titulo: 'Conversa por vídeo',
        texto: 'Entendo a sua rotina, o que fica, o que sai e quanto você quer gastar.',
      },
      {
        titulo: 'Estudo',
        texto: 'Desenho o layout e escolho cores, materiais e móveis dentro desse limite.',
      },
      {
        titulo: 'Entrega',
        texto: 'Você recebe tudo em PDF, e eu explico em uma segunda conversa.',
      },
    ],
    entrega: [
      'Layout com medidas',
      'Cores e materiais',
      'Lista de móveis com o tamanho certo de cada um',
      'Uma conversa para tirar dúvidas',
    ],
    perguntas: [
      {
        pergunta: 'A consultoria serve para tirar parede ou mudar tomada?',
        resposta:
          'Não. Isso é reforma e pede visita e responsável técnico. Em Uberlândia e Araxá eu faço. Em outra cidade, contrate um arquiteto que possa ir até aí.',
        link: {
          rotulo: 'Ver reforma com plano e RRT',
          href: '/servicos/reforma-de-apartamento',
        },
      },
      {
        pergunta: 'E se eu errar as medidas?',
        resposta:
          'Eu peço fotos com a trena aparecendo e confiro tudo com você no vídeo, antes de desenhar.',
      },
      {
        pergunta: 'Posso incluir mais de um ambiente?',
        resposta:
          'Pode. Se forem vários, costuma compensar mais o projeto de interiores, que já inclui o desenho da marcenaria.',
        link: { rotulo: 'Ver interiores', href: '/servicos/interiores-de-apartamento' },
      },
      {
        pergunta: 'Quanto custa?',
        resposta:
          'O valor depende do ambiente e do que entra na entrega. Me conte qual é o seu e eu respondo com a proposta por escrito.',
      },
    ],
    projetos: ['quarto-bosque-encantado', 'quarto-essencia-serena', 'entre-tons'],
    mensagem:
      'Oi, Giordanna! Vi no seu site a consultoria on-line e quero resolver um ambiente da minha casa.',
  },
  {
    slug: 'executivo-e-bim-para-escritorios',
    nome: 'Executivo, BIM e render para escritórios',
    titulo: 'Projeto executivo, BIM e render para escritórios',
    descricao:
      'Documentação executiva, modelagem BIM e render para escritórios de arquitetura e construtoras, em Archicad e SketchUp. Em Uberlândia ou a distância.',
    resumo: 'Reforço para escritórios e construtoras: executivo, modelagem e imagens.',
    atendimento: 'Uberlândia e Araxá, presencial ou híbrido. Todo o Brasil, a distância.',
    areas: 'Brasil',
    apresentacao:
      'Quando a sua equipe está no limite, eu assumo a documentação: executivo, modelo BIM, detalhamento de marcenaria e imagens, no padrão do seu escritório. Fiz a documentação executiva da Trattoria e da Suíte Premium do InCanto Residence Club, com projeto da Unyt e gerenciamento da VISTAÈ.',
    paraQuem: [
      'Escritório com projeto aprovado e sem equipe livre para o executivo.',
      'Construtora que precisa do detalhamento para a obra.',
      'Arquiteto que projeta sozinho e quer imagens para apresentar ao cliente.',
    ],
    etapas: [
      {
        titulo: 'Padrão',
        texto: 'Você me manda o template, um projeto pronto como referência e o escopo.',
      },
      {
        titulo: 'Proposta',
        texto: 'Respondo por escrito com as pranchas ou imagens incluídas, o prazo e o valor.',
      },
      {
        titulo: 'Produção',
        texto: 'Envio em partes, para você revisar uma antes de a próxima começar.',
      },
      {
        titulo: 'Entrega',
        texto: 'Arquivo nativo e PDF, com os nomes e as camadas do seu padrão.',
      },
    ],
    entrega: [
      'Modelo em Archicad ou SketchUp',
      'Pranchas do executivo e dos detalhes',
      'Detalhamento de marcenaria, bancadas e revestimentos',
      'Renders em Enscape',
    ],
    perguntas: [
      {
        pergunta: 'Em que programas você trabalha?',
        resposta:
          'Archicad é o que mais domino. Também trabalho em SketchUp com Layout e faço as imagens em Enscape. Conheço Revit, AutoCAD e V-Ray em nível mais básico.',
      },
      {
        pergunta: 'De quem é a autoria do projeto?',
        resposta:
          'De quem projetou. Eu entro na equipe pela documentação, e o crédito e o RRT ficam combinados na proposta.',
      },
      {
        pergunta: 'Quem já trabalhou com você?',
        resposta:
          'Valquíria, da VISTAÈ, Whallst Guibson, da WG Arquitetura, e Nathalia, do Estúdio 300. O que eles contam está na home.',
        link: { rotulo: 'Ler os depoimentos', href: '/#depoimentos' },
      },
    ],
    projetos: [
      'trattoria-incanto-residence-club',
      'suite-premium-incanto-residence-club',
      'consultorio-ginecocare',
    ],
    mensagem:
      'Oi, Giordanna! Vi no seu site o trabalho para escritórios e quero conversar sobre uma demanda.',
  },
];

/** A página que lista os Serviços: a moldura, e como um trabalho começa. */
export const paginaDeServicos = {
  titulo: 'Serviços',
  tituloDaBusca: 'Serviços de arquitetura e interiores em Uberlândia',
  descricao:
    'Interiores de apartamento e reforma com plano e RRT em Uberlândia e Araxá, consultoria on-line para todo o Brasil e projeto executivo para escritórios.',
  resumo: 'Do primeiro layout aos desenhos que vão para a obra.',
  chamada:
    'Do primeiro layout aos desenhos que vão para a obra. Escolha o que mais se parece com o seu caso.',
  comoComeca: {
    titulo: 'Como começa',
    etapas: [
      {
        titulo: 'Você conta o que precisa',
        texto: 'Pelo WhatsApp ou pelo formulário, com a planta ou fotos, se tiver.',
      },
      {
        titulo: 'Eu mando a proposta',
        texto: 'Por escrito, com o que está incluso, o prazo e o valor.',
      },
      {
        titulo: 'A gente assina e começa',
        texto: 'Com contrato, para os dois lados saberem o que esperar.',
      },
    ],
  },
} as const;

/** Os títulos dos blocos de cada página de Serviço. */
export const blocosDoServico = {
  /** Fica sob o primeiro botão: quem chega pela busca não passa por `/servicos`. */
  acordo: 'Proposta por escrito e contrato em todo trabalho.',
  entrega: 'O que você recebe',
  paraQuem: 'Para quem é',
  etapas: 'Como funciona',
  projetos: 'No portfólio',
  /** Boa parte foi feita em escritórios de outros: o CAU pede o crédito (5.2.12). */
  credito:
    'Parte foi feita na equipe de outros escritórios. Quem participou está na página de cada projeto.',
  perguntas: 'Perguntas comuns',
  outros: 'Outros serviços',
} as const;
