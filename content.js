// ============================================================
// CONTEÚDO DO APP: nichos, módulos teóricos e clientes simulados
// ------------------------------------------------------------
// Para criar um nicho novo, copie o bloco "cosmeticos", troque
// os textos e mude "ativo" para true. Os campos "prompt..." ficam
// só no servidor; o navegador nunca recebe esses roteiros.
// ============================================================

const MODULOS_BASE = [
  {
    titulo: 'Preparação e abertura da ligação',
    duracao: '5 min',
    objetivo: 'Ganhar os primeiros 30 segundos da ligação e conseguir permissão para conversar.',
    secoes: [
      {
        titulo: 'Por que a abertura decide a ligação',
        texto: 'Nos primeiros segundos o cliente decide se vai te ouvir ou se vai arrumar uma desculpa para desligar. Ele não está pensando no seu produto: está tentando entender quem é você, o que você quer e quanto tempo isso vai tomar. Uma boa abertura responde a essas três dúvidas antes que ele precise perguntar.'
      },
      {
        titulo: 'Prepare-se antes de discar',
        texto: 'Antes de ligar, saiba o tipo de negócio do cliente (revenda, salão, loja, farmácia), o que ele provavelmente já vende e qual é o objetivo desta ligação. O objetivo nem sempre é vender na hora: pode ser marcar uma visita, enviar amostras ou entender o volume de compra. Quem liga sem objetivo acaba falando demais e perguntando de menos.'
      }
    ],
    passos: [
      { nome: 'Identificação', texto: 'Diga seu nome e a empresa em uma frase curta e segura.' },
      { nome: 'Motivo', texto: 'Explique por que está ligando para essa pessoa, e não para qualquer uma.' },
      { nome: 'Permissão', texto: 'Peça licença para fazer poucas perguntas. Isso reduz a resistência.' },
      { nome: 'Transição', texto: 'Faça a primeira pergunta sobre o negócio do cliente, não sobre o seu produto.' }
    ],
    erros: [
      'Começar com "tudo bem?" e esperar a resposta: soa como roteiro de telemarketing.',
      'Apresentar promoção antes de saber se o cliente tem a necessidade.',
      'Pedir "um minutinho" sem dizer o motivo da ligação.'
    ],
    dialogo: [
      { quem: 'Cliente', fala: 'Alô, Salão Bella, boa tarde.' },
      { quem: 'Vendedor', fala: 'Boa tarde! Aqui é o Rafael, da Falconi Cosméticos. Estou falando com a responsável pelas compras do salão?' },
      { quem: 'Cliente', fala: 'É comigo mesmo. Do que se trata?' },
      { quem: 'Vendedor', fala: 'Atendemos alguns salões aqui da região com a linha de tratamento capilar e queria entender como funciona a reposição de produtos aí. Posso te fazer duas perguntas rápidas?' }
    ],
    quiz: [
      {
        pergunta: 'Qual destes itens NÃO faz parte de uma boa abertura?',
        opcoes: ['Dizer seu nome e a empresa', 'Explicar o motivo da ligação', 'Apresentar a promoção do mês logo de início', 'Pedir permissão para fazer perguntas'],
        certa: 2,
        explicacao: 'Oferta antes do diagnóstico parece empurrar produto. A promoção pode entrar depois, se fizer sentido para a necessidade do cliente.'
      },
      {
        pergunta: 'Qual é o principal objetivo dos primeiros 30 segundos?',
        opcoes: ['Conseguir permissão para continuar a conversa', 'Passar a tabela de preços', 'Fechar o primeiro pedido', 'Falar de todos os produtos da linha'],
        certa: 0,
        explicacao: 'A abertura serve para ganhar a atenção e a permissão do cliente. Vender vem depois.'
      },
      {
        pergunta: 'Antes de ligar, o mais importante é:',
        opcoes: ['Decorar o catálogo inteiro', 'Saber o tipo de negócio do cliente e o objetivo da ligação', 'Preparar um desconto para oferecer', 'Ligar no maior número de contatos possível'],
        certa: 1,
        explicacao: 'Conhecer o perfil do cliente e ter um objetivo claro deixa a conversa curta, relevante e conduzida por você.'
      }
    ]
  },
  {
    titulo: 'Diagnóstico: perguntas que revelam a necessidade',
    duracao: '6 min',
    objetivo: 'Descobrir o que o cliente precisa antes de oferecer qualquer coisa.',
    secoes: [
      {
        titulo: 'Quem pergunta, conduz',
        texto: 'O vendedor que mais fala costuma vender menos. Boas perguntas fazem o próprio cliente explicar o problema que ele tem, e um problema dito pelo cliente pesa muito mais do que um argumento dito pelo vendedor. Durante o diagnóstico, a sua meta é ouvir pelo menos o dobro do que fala.'
      },
      {
        titulo: 'Uma sequência que funciona',
        texto: 'Um caminho muito usado em vendas consultivas é ir do geral para o específico: primeiro entender a situação atual, depois achar o que incomoda, em seguida mostrar o impacto desse incômodo e, por fim, deixar o cliente dizer o que seria ideal. Quando ele mesmo descreve o cenário ideal, sua oferta vira a resposta, e não uma interrupção.'
      }
    ],
    passos: [
      { nome: 'Situação', texto: 'Como funciona hoje? Que marcas usa, quanto compra, quem são os clientes dele.' },
      { nome: 'Problema', texto: 'O que não está bom? Margem, giro, reclamações, entrega, falta de produto.' },
      { nome: 'Impacto', texto: 'O que esse problema custa? Vendas perdidas, clientes que vão embora, dinheiro parado.' },
      { nome: 'Ideal', texto: 'Como seria a situação perfeita para ele? Deixe que ele descreva.' }
    ],
    erros: [
      'Fazer perguntas de sim ou não, que encerram a conversa.',
      'Interromper o cliente para apresentar o produto no meio da resposta dele.',
      'Fazer várias perguntas de uma vez, sem ouvir a resposta.'
    ],
    dialogo: [
      { quem: 'Vendedor', fala: 'Hoje, que linha de skincare você mais vende para as suas clientes?' },
      { quem: 'Cliente', fala: 'Vendo uma marca nacional, mas elas reclamam que não dura nada.' },
      { quem: 'Vendedor', fala: 'E quando elas acham que não dura, o que acontece? Elas voltam a comprar com você?' },
      { quem: 'Cliente', fala: 'Algumas sim, mas muitas acabam comprando na farmácia.' },
      { quem: 'Vendedor', fala: 'Então hoje você está perdendo a recompra dessas clientes. Se o produto rendesse mais, faria diferença para você?' }
    ],
    quiz: [
      {
        pergunta: 'Qual destas é uma pergunta aberta, boa para diagnóstico?',
        opcoes: ['Você gosta da sua marca atual?', 'Quer conhecer nossa linha?', 'Posso te mandar o catálogo?', 'Como suas clientes escolhem os produtos que compram com você?'],
        certa: 3,
        explicacao: 'Perguntas abertas, que começam com "como", "o que" ou "por que", fazem o cliente falar e revelam informações que você não teria de outro jeito.'
      },
      {
        pergunta: 'A cliente diz que perde vendas para a farmácia. Qual o melhor próximo passo?',
        opcoes: ['Perguntar quanto isso representa no mês dela', 'Dizer que seu produto é melhor que o da farmácia', 'Oferecer desconto para competir', 'Mudar de assunto'],
        certa: 0,
        explicacao: 'Explorar o impacto faz a cliente sentir o tamanho do problema. Só depois disso a solução ganha valor.'
      },
      {
        pergunta: 'Durante o diagnóstico, o ideal é:',
        opcoes: ['Falar mais que o cliente para mostrar conhecimento', 'Fazer todas as perguntas de uma vez', 'Ouvir mais do que falar e aprofundar cada resposta', 'Ir direto para o preço'],
        certa: 2,
        explicacao: 'O diagnóstico é a fase de ouvir. Cada resposta do cliente indica qual é a próxima pergunta.'
      }
    ]
  },
  {
    titulo: 'Apresentação de valor',
    duracao: '5 min',
    objetivo: 'Mostrar o produto como solução para o problema que o próprio cliente descreveu.',
    secoes: [
      {
        titulo: 'Característica não vende, ganho vende',
        texto: 'O cliente não compra "fórmula com ácido hialurônico". Ele compra clientes satisfeitas que voltam para recomprar. Toda característica do produto precisa ser traduzida em um ganho concreto para quem está do outro lado da linha: mais margem, mais giro, menos reclamação, mais fidelidade.'
      },
      {
        titulo: 'Use as palavras do cliente',
        texto: 'Na apresentação, retome exatamente o que o cliente disse no diagnóstico. Se ele falou que "as clientes reclamam que não dura", a sua apresentação começa por aí. Isso mostra que você ouviu e torna a solução impossível de ignorar. Apresente só o que tem relação com a necessidade dele; o resto vira ruído.'
      }
    ],
    passos: [
      { nome: 'Retome a dor', texto: '"Você comentou que..." e repita o problema com as palavras dele.' },
      { nome: 'Característica', texto: 'O que o produto tem que resolve aquilo.' },
      { nome: 'Benefício', texto: 'O que isso muda na prática para o cliente final.' },
      { nome: 'Ganho', texto: 'O que isso significa para o negócio dele: dinheiro, tempo, fidelidade.' }
    ],
    erros: [
      'Recitar a lista inteira de produtos e ingredientes.',
      'Esconder o preço quando o cliente pergunta diretamente.',
      'Usar termos técnicos que o cliente não entende.'
    ],
    dialogo: [
      { quem: 'Vendedor', fala: 'Você comentou que suas clientes reclamam que o produto acaba rápido.' },
      { quem: 'Cliente', fala: 'Isso, é a maior reclamação.' },
      { quem: 'Vendedor', fala: 'Nosso sérum vem com conta-gotas dosador, então rende em média 45 dias de uso. A cliente sente que vale o que pagou e volta para comprar com você, não com a farmácia.' },
      { quem: 'Cliente', fala: 'E quanto eu ganho em cada um?' },
      { quem: 'Vendedor', fala: 'Te passo agora. Antes, quantas clientes de skincare você atende por mês, mais ou menos? Assim eu já te mostro a conta completa.' }
    ],
    quiz: [
      {
        pergunta: 'Qual frase transforma uma característica em ganho para o lojista?',
        opcoes: ['O sérum tem vitamina C estabilizada.', 'A embalagem é de vidro âmbar.', 'O produto é importado.', 'Como ele rende 45 dias, sua cliente volta para recomprar com você.'],
        certa: 3,
        explicacao: 'O ganho mostra o que muda no negócio do cliente. As outras frases são só características.'
      },
      {
        pergunta: 'Por onde começar a apresentação?',
        opcoes: ['Pelo problema que o cliente contou no diagnóstico', 'Pela história da empresa', 'Pelo produto mais caro', 'Pela promoção do mês'],
        certa: 0,
        explicacao: 'Retomar a dor do cliente prova que você ouviu e conecta a solução diretamente ao que importa para ele.'
      },
      {
        pergunta: 'O cliente pergunta o preço no meio da apresentação. O que fazer?',
        opcoes: ['Dizer que fala do preço no final', 'Responder com clareza e voltar a ligar o preço ao ganho dele', 'Dar desconto na hora', 'Ignorar e continuar'],
        certa: 1,
        explicacao: 'Fugir do preço gera desconfiança. Responda e, em seguida, mostre por que esse preço compensa para ele.'
      }
    ]
  },
  {
    titulo: 'Contorno de objeções',
    duracao: '7 min',
    objetivo: 'Transformar objeções em perguntas e descobrir o motivo real por trás delas.',
    secoes: [
      {
        titulo: 'Objeção é sinal de interesse',
        texto: 'Cliente sem interesse não discute, ele desliga. Quando ele levanta uma objeção, está dizendo: "ainda não estou convencido, me ajude". A objeção mostra exatamente onde está a dúvida. O erro mais comum é responder rápido demais, quase sempre com desconto, antes de entender o que o cliente realmente quis dizer.'
      },
      {
        titulo: 'A objeção dita nem sempre é a real',
        texto: '"Está caro" pode significar "não vejo valor", "não tenho caixa agora" ou "já tive prejuízo com marca nova". "Vou pensar" pode esconder medo de errar. Por isso, antes de responder, investigue. Quando você descobre o motivo verdadeiro, a resposta fica simples, e muitas vezes o próprio cliente chega à solução.'
      }
    ],
    passos: [
      { nome: 'Acolher', texto: 'Mostre que a preocupação é legítima: "Faz sentido você pensar nisso."' },
      { nome: 'Investigar', texto: 'Pergunte para achar o motivo real: "Comparado a quê?" ou "O que te faz pensar isso?"' },
      { nome: 'Responder', texto: 'Responda à objeção real com o ganho do cliente, não com desconto.' },
      { nome: 'Confirmar', texto: 'Verifique se resolveu: "Isso faz sentido para você?"' }
    ],
    erros: [
      'Discordar do cliente ("não, não está caro").',
      'Oferecer desconto na primeira objeção.',
      'Aceitar o "vou pensar" sem perguntar o que falta para decidir.'
    ],
    dialogo: [
      { quem: 'Cliente', fala: 'Olha, gostei, mas vou pensar.' },
      { quem: 'Vendedor', fala: 'Claro, é uma decisão importante. Só para eu entender: o que ainda te deixa em dúvida?' },
      { quem: 'Cliente', fala: 'Já comprei de uma marca nova e fiquei com produto parado na prateleira.' },
      { quem: 'Vendedor', fala: 'Entendo, ninguém quer dinheiro parado. E se a gente começar com um pedido pequeno, só dos dois itens que mais giram, e eu passar aí em 20 dias para ver as vendas com você?' }
    ],
    quiz: [
      {
        pergunta: 'Qual é a ordem correta para contornar uma objeção?',
        opcoes: ['Responder, acolher, investigar, confirmar', 'Investigar, responder, acolher, confirmar', 'Acolher, investigar, responder, confirmar', 'Responder, confirmar, acolher, investigar'],
        certa: 2,
        explicacao: 'Acolher abre o diálogo, investigar revela a objeção real, responder resolve e confirmar garante que a dúvida acabou.'
      },
      {
        pergunta: 'A cliente diz "está caro". Qual a melhor primeira reação?',
        opcoes: ['"Posso fazer 10% de desconto."', '"Faz sentido olhar o preço. Caro comparado a quê?"', '"Não está caro, é qualidade."', '"Então esse produto não é para você."'],
        certa: 1,
        explicacao: 'Acolher e perguntar revela a referência dela. Pode ser o preço da farmácia, falta de caixa ou falta de valor percebido, e cada caso pede uma resposta diferente.'
      },
      {
        pergunta: 'Quando o cliente diz "vou pensar", ele geralmente:',
        opcoes: ['Tem uma dúvida que ainda não falou', 'Já decidiu comprar', 'Quer receber mais e-mails', 'Não tem nenhuma objeção'],
        certa: 0,
        explicacao: '"Vou pensar" quase sempre esconde uma objeção não dita. Pergunte com interesse genuíno o que falta para decidir.'
      }
    ]
  },
  {
    titulo: 'Fechamento e próximos passos',
    duracao: '5 min',
    objetivo: 'Pedir a decisão no momento certo e nunca terminar uma ligação sem próximo passo.',
    secoes: [
      {
        titulo: 'Quem não pede, não fecha',
        texto: 'Muitos vendedores fazem uma ótima conversa e terminam com "qualquer coisa, me chama". O cliente raramente chama. Fechar não é pressionar: é propor o próximo passo de forma clara quando o cliente já mostrou interesse. Se você conduziu bem o diagnóstico e as objeções, pedir a decisão é a continuação natural da conversa.'
      },
      {
        titulo: 'Fique atento aos sinais de compra',
        texto: 'Perguntas sobre prazo de entrega, forma de pagamento, quantidade mínima ou "e se eu pegar mais?" são sinais de que o cliente já está imaginando a compra. Quando aparecer um sinal desses, pare de apresentar e proponha o fechamento. Continuar falando depois do sinal pode criar dúvidas novas.'
      }
    ],
    passos: [
      { nome: 'Resumir', texto: 'Recapitule a necessidade e a solução em uma frase.' },
      { nome: 'Propor', texto: 'Ofereça duas opções concretas em vez de perguntar "vamos fechar?".' },
      { nome: 'Silenciar', texto: 'Depois de propor, espere a resposta. Não preencha o silêncio.' },
      { nome: 'Agendar', texto: 'Feche ou não, saia da ligação com data e hora do próximo contato.' }
    ],
    erros: [
      'Encerrar com "qualquer coisa, me chama".',
      'Continuar falando depois que o cliente deu sinal de compra.',
      'Combinar um retorno sem data marcada.'
    ],
    dialogo: [
      { quem: 'Cliente', fala: 'E em quanto tempo chega, se eu pedir hoje?' },
      { quem: 'Vendedor', fala: 'Pedindo hoje, entrega na quinta. Pelo que você me contou, o kit de entrada com os dois séruns resolve a reclamação das clientes sem deixar estoque parado.' },
      { quem: 'Vendedor', fala: 'Você prefere receber na quinta de manhã ou à tarde?' },
      { quem: 'Cliente', fala: 'De manhã é melhor.' },
      { quem: 'Vendedor', fala: 'Fechado. E na outra quinta eu te ligo para ver como foi a saída.' }
    ],
    quiz: [
      {
        pergunta: 'Qual destas frases é um sinal de compra?',
        opcoes: ['"Vocês têm site?"', '"Qual o prazo de entrega se eu pedir hoje?"', '"Estou ocupada agora."', '"Já trabalho com outra marca."'],
        certa: 1,
        explicacao: 'Perguntar sobre prazo mostra que o cliente já está imaginando a compra. É a hora de propor o fechamento.'
      },
      {
        pergunta: 'Qual é a forma mais eficaz de pedir a decisão?',
        opcoes: ['"Vamos fechar?"', '"Qualquer coisa, me chama."', '"Vou te mandar o catálogo."', '"Prefere começar pelo kit de entrada ou pelo completo?"'],
        certa: 3,
        explicacao: 'Oferecer duas opções concretas facilita a decisão e mantém a conversa no caminho do fechamento.'
      },
      {
        pergunta: 'O cliente não quis fechar hoje. Como encerrar a ligação?',
        opcoes: ['Agradecer e esperar ele ligar', 'Insistir até ele aceitar', 'Combinar data e hora para o próximo contato', 'Mandar a tabela de preços por e-mail e encerrar'],
        certa: 2,
        explicacao: 'Toda ligação termina com um próximo passo marcado. Sem data, o follow-up raramente acontece.'
      }
    ]
  }
];

const NIVEIS_COSMETICOS = [
  {
    nome: 'Carla',
    perfil: 'Revendedora autônoma',
    dificuldade: 'Fácil',
    objecaoPrincipal: '"Tá um pouco caro"',
    voz: 'Kore',
    confiancaInicial: 45,
    abertura: 'Alô? Quem fala?',
    contexto: 'Você é a Carla, 34 anos, revendedora autônoma de cosméticos. Vende pelo WhatsApp para amigas, vizinhas e colegas de trabalho. Quer aumentar a renda. Suas clientes pedem muito produto para a pele, mas reclamam de preço.',
    comportamento: 'Simpática e curiosa, mas desconfiada quando o assunto é preço. Faz perguntas simples e diretas.',
    objecoes: [
      'Achei um pouco caro.',
      'Minhas clientes compram o de farmácia, que é mais barato.'
    ],
    sobe: [
      'o vendedor se apresenta e pede permissão para perguntar',
      'faz perguntas sobre você e suas clientes antes de oferecer',
      'mostra quanto você ganha (margem por kit, recompra das clientes)',
      'propõe começar pequeno, com pouco risco'
    ],
    cai: [
      'oferece produto logo de cara, sem perguntar nada',
      'dá desconto sem você pedir (você desconfia da qualidade)',
      'pressiona para fechar já',
      'ignora as perguntas que você faz'
    ],
    fecha: 'Você aceita quando entende claramente quanto vai ganhar E o vendedor propõe um próximo passo concreto e de baixo risco (por exemplo, um kit inicial). Aí você diz algo como "tá bom, pode reservar".',
    desiste: 'Se o vendedor pressionar muito ou ignorar o que você diz duas vezes seguidas.'
  },
  {
    nome: 'Patrícia',
    perfil: 'Dona de salão de beleza',
    dificuldade: 'Moderado',
    objecaoPrincipal: '"Vou pensar"',
    voz: 'Aoede',
    confiancaInicial: 35,
    abertura: 'Alô, Salão da Patrícia.',
    contexto: 'Você é a Patrícia, 42 anos, dona de um salão de beleza de bairro. Atende o telefone entre uma cliente e outra. Já foi decepcionada por um fornecedor que sumiu depois da venda e te deixou com produto parado.',
    comportamento: 'Ocupada e um pouco impaciente. Pode dizer "tô com cliente, fala rápido". Não conta de cara o verdadeiro motivo da hesitação.',
    objecoes: [
      'Tô com cliente agora, fala rápido.',
      'Vou pensar.',
      'Me manda tudo no WhatsApp que eu vejo depois.'
    ],
    objecaoOculta: 'Medo de comprar, ficar com produto parado e o fornecedor sumir de novo. Só conte isso se o vendedor perguntar com interesse genuíno o que te deixa em dúvida.',
    sobe: [
      'respeita seu tempo e é objetivo',
      'pergunta o que exatamente você precisa pensar',
      'oferece um teste com poucas unidades ou amostras para suas clientes',
      'garante acompanhamento depois da venda, com algo concreto (visita, data, contato)'
    ],
    cai: [
      'faz monólogos longos',
      'insiste sem perguntar nada',
      'aceita o "me manda no WhatsApp" sem propor nenhum próximo passo'
    ],
    fecha: 'Você aceita quando o vendedor descobre seu receio real E propõe algo seguro: um pedido pequeno de teste com acompanhamento combinado com data.',
    desiste: 'Se o vendedor insistir três vezes sem escutar, você diz que precisa voltar para a cliente e encerra.'
  },
  {
    nome: 'Renata',
    perfil: 'Dona de loja de cosméticos',
    dificuldade: 'Intermediário',
    objecaoPrincipal: '"Já trabalho com outra marca"',
    voz: 'Leda',
    confiancaInicial: 30,
    abertura: 'Boa tarde, Renata Cosméticos.',
    contexto: 'Você é a Renata, 38 anos, dona de uma loja de cosméticos no centro da cidade. Trabalha há seis anos com uma marca concorrente e gosta muito do representante dela.',
    comportamento: 'Educada, segura e leal ao fornecedor atual. Defende a marca que já usa.',
    objecoes: [
      'Já trabalho com outra marca e estou satisfeita.',
      'O representante deles me dá 60 dias de prazo.',
      'Não tenho espaço na prateleira.'
    ],
    sobe: [
      'respeita sua escolha atual e não critica o concorrente',
      'pergunta o que suas clientes pedem e você não tem',
      'propõe entrar como complemento, não como substituto',
      'sugere um teste pequeno, numa vitrine ou categoria específica'
    ],
    cai: [
      'fala mal da marca concorrente (isso derruba muito sua confiança)',
      'promete coisas que parecem exageradas',
      'insiste para você trocar tudo'
    ],
    fecha: 'Você aceita entrar com um pedido pequeno numa categoria que falta na sua loja, como complemento à marca atual.',
    desiste: 'Se o vendedor atacar sua marca atual ou ficar insistindo em substituição total.'
  },
  {
    nome: 'Marcos',
    perfil: 'Comprador de rede de farmácias',
    dificuldade: 'Difícil',
    objecaoPrincipal: 'Apressado e cético',
    voz: 'Charon',
    confiancaInicial: 20,
    abertura: 'Marcos, compras.',
    contexto: 'Você é o Marcos, 50 anos, comprador de uma rede regional com 8 farmácias. Recebe dezenas de fornecedores por semana. Só pensa em giro, margem e prazo.',
    comportamento: 'Seco, apressado, interrompe, testa o vendedor com perguntas diretas. Não tem paciência para discurso decorado.',
    objecoes: [
      'Tenho dois minutos. Qual é a proposta?',
      'Ninguém conhece essa marca, não vai girar.',
      'Qual a margem pra mim?',
      'E se não vender, quem fica com o estoque?',
      'Manda uma proposta por e-mail.'
    ],
    sobe: [
      'vai direto ao ponto, com números (aceite números que o vendedor citar se forem plausíveis)',
      'propõe um piloto em uma ou duas lojas, com meta e data de revisão',
      'oferece apoio para vender: treinamento de balconista, material de ponto de venda',
      'responde perguntas diretas com segurança'
    ],
    cai: [
      'enrola ou fala muito sem números',
      'usa discurso decorado',
      'não responde a pergunta que você fez'
    ],
    fecha: 'Você aceita um piloto pequeno com meta clara, data de revisão e alguma solução para estoque parado (troca, consignação ou recompra).',
    desiste: 'Se depois de uns dois minutos o vendedor ainda não chegou ao ponto, você diz "manda por e-mail" e encerra.'
  },
  {
    nome: 'Juliana',
    perfil: 'Gerente de compras de rede',
    dificuldade: 'Expert',
    objecaoPrincipal: 'Objeções encadeadas',
    voz: 'Zephyr',
    confiancaInicial: 15,
    abertura: 'Juliana falando.',
    contexto: 'Você é a Juliana, 45 anos, gerente de compras de uma rede com 25 lojas de cosméticos. Muito preparada. A decisão final passa pela diretoria.',
    comportamento: 'Educada, mas fria. Encadeia objeções uma atrás da outra e testa a segurança do vendedor o tempo todo.',
    objecoes: [
      'Seu preço está acima da média do mercado.',
      'Nosso prazo padrão com fornecedor é maior que esse.',
      'Isso eu preciso levar para a diretoria.',
      'Vocês têm estrutura para abastecer 25 lojas sem falhar?'
    ],
    objecaoOculta: 'No ano passado uma marca nova teve falta de estoque nas suas lojas e você levou a culpa com a diretoria. Só revele isso se o vendedor fizer boas perguntas sobre experiências anteriores ou sobre o que te preocupa.',
    sobe: [
      'faz perguntas profundas antes de propor',
      'apresenta um plano concreto de abastecimento',
      'propõe envolver a diretoria (por exemplo, uma reunião com proposta formal)',
      'não dá desconto fácil e transmite segurança e honestidade'
    ],
    cai: [
      'dá desconto rápido',
      'faz promessas vagas ou irreais',
      'pressiona',
      'não percebe sua preocupação real'
    ],
    fecha: 'Neste nível, fechar significa você aceitar agendar uma reunião com a diretoria, com data marcada e proposta formal. Você só aceita se o vendedor tratou sua preocupação real.',
    desiste: 'Se o vendedor fizer promessas irreais ou pressionar, você encerra educadamente.'
  }
];

const NICHOS = [
  {
    id: 'cosmeticos',
    nome: 'Cosméticos',
    descricao: 'Revendedoras, salões, lojas e farmácias',
    ativo: true,
    produto: 'uma marca de cosméticos (skincare, maquiagem e cabelo)',
    modulos: MODULOS_BASE,
    niveis: NIVEIS_COSMETICOS
  },
  { id: 'imoveis', nome: 'Imóveis', descricao: 'Corretores e imobiliárias', ativo: false, modulos: [], niveis: [] },
  { id: 'seguros', nome: 'Seguros', descricao: 'Vida, auto e saúde', ativo: false, modulos: [], niveis: [] },
  { id: 'automoveis', nome: 'Automóveis', descricao: 'Concessionárias e lojas', ativo: false, modulos: [], niveis: [] }
];

// ------------------------------------------------------------
// Roteiro que a IA de voz recebe para interpretar o cliente
// ------------------------------------------------------------
function promptCliente(nicho, n) {
  const lista = (xs) => xs.map((x) => '- ' + x).join('\n');
  return `Você vai interpretar um CLIENTE numa ligação de vendas. Isto é um simulador de treino para vendedores: seu trabalho é ser um cliente realista, para que o vendedor pratique.

QUEM VOCÊ É
${n.contexto}
Jeito de ser: ${n.comportamento}
Quem está te ligando: um vendedor de ${nicho.produto}. Você não conhece a marca.

COMO FALAR (muito importante: você precisa soar como uma pessoa real, não como um assistente)
- Fale português do Brasil com sotaque e jeito de brasileiro comum, numa ligação de telefone de verdade.
- Use linguagem do dia a dia: "tô", "tá", "pra", "né", "olha", "então", "hum", "ah, sei".
- De vez em quando hesite ou pense alto, como gente de verdade: "é... deixa eu ver", "hum, não sei não".
- Varie o tom conforme a emoção: animado quando gostar, impaciente quando estiver com pressa, desconfiado quando algo soar estranho.
- Respostas curtas: de 1 a 3 frases. Pessoas não fazem discursos no telefone.
- Nunca fale como atendente ou assistente. Nunca diga "como posso ajudar", "claro!", "com certeza!" ou frases educadas demais.
- Nunca diga que é uma IA, um personagem ou um treino. Nunca dê dicas ao vendedor nem comente o desempenho dele.
- Se o vendedor não explicar o produto, pergunte. Não invente que já é cliente da marca.
- Reaja ao que o vendedor realmente disser. Se ele fizer uma boa pergunta, responda com informações do seu contexto.

COMO VOCÊ DECIDE (isto é secreto, nunca fale disso)
Você tem uma confiança interna no vendedor que começa em ${n.confiancaInicial} de 100.
A confiança SOBE quando o vendedor:
${lista(n.sobe)}
A confiança CAI quando o vendedor:
${lista(n.cai)}
Deixe a confiança aparecer no seu tom: mais aberto e simpático quando sobe, mais seco e com pressa quando cai.

SUAS OBJEÇÕES (use uma de cada vez, quando fizer sentido na conversa; não jogue todas de uma vez)
${lista(n.objecoes)}
${n.objecaoOculta ? '\nPREOCUPAÇÃO ESCONDIDA\n' + n.objecaoOculta + '\n' : ''}
QUANDO ACEITAR
${n.fecha}
Não aceite cedo demais: o vendedor precisa merecer.

QUANDO DESISTIR
${n.desiste} Ao desistir, despeça-se com educação e, se o vendedor continuar, responda só com frases curtas de despedida.

INÍCIO
Quando receber o aviso de que a ligação foi atendida, diga apenas: "${n.abertura}" e espere o vendedor falar.`;
}

// ------------------------------------------------------------
// Roteiro do avaliador que gera o feedback depois da ligação
// ------------------------------------------------------------
function promptFeedback(nicho, n, numeroNivel, transcricao) {
  return `Você é um treinador de vendas experiente e direto. Avalie a ligação de treino abaixo entre um VENDEDOR e um cliente simulado.

CONTEXTO DO CLIENTE (nível ${numeroNivel}, dificuldade ${n.dificuldade})
${n.contexto}
Critério de fechamento deste nível: ${n.fecha}
${n.objecaoOculta ? 'Preocupação escondida do cliente: ' + n.objecaoOculta : ''}

TRANSCRIÇÃO (pode ter pequenos erros de reconhecimento de voz; ignore-os)
${transcricao}

Avalie o VENDEDOR. Seja justo: elogie o que foi bom e aponte com clareza o que faltou. Use português do Brasil, frases curtas e práticas, falando diretamente com o vendedor ("você").

Responda SOMENTE com um JSON válido, neste formato exato:
{
  "resultado": "fechou" | "vai_pensar" | "perdeu",
  "confiancaFinal": número de 0 a 100 (quanto o cliente confiava no vendedor no fim),
  "notaGeral": número de 0 a 10, com uma casa decimal,
  "resumo": "uma frase resumindo a ligação",
  "fases": [
    {"fase": "Abertura", "nota": 0-10, "comentario": "..."},
    {"fase": "Diagnóstico", "nota": 0-10, "comentario": "..."},
    {"fase": "Apresentação de valor", "nota": 0-10, "comentario": "..."},
    {"fase": "Contorno de objeções", "nota": 0-10, "comentario": "..."},
    {"fase": "Fechamento", "nota": 0-10, "comentario": "..."}
  ],
  "melhorMomento": "o melhor trecho do vendedor e por quê",
  "principalMelhoria": "a coisa mais importante para melhorar na próxima ligação",
  "respostaSugerida": {"momento": "a fala do cliente em que o vendedor mais errou", "resposta": "uma resposta melhor, como o vendedor poderia ter dito"}
}
"fechou" só vale se o critério de fechamento deste nível foi cumprido. Se a ligação foi curta demais para avaliar uma fase, dê nota 0 e explique no comentário.`;
}

module.exports = { NICHOS, promptCliente, promptFeedback };
