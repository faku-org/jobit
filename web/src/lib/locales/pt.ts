import type { Messages } from './es.ts'

/** Parcial a propósito: lo que falta cae al español (`translate`). */
export const pt: Partial<Messages> = {
  'island.tagline': 'Vagas de emprego no Uruguai',
  'island.news': 'Novidades',
  'island.help': 'Ajuda',
  'island.preferences': 'Preferências',

  'menu.theme': 'Tema',
  'menu.language': 'Idioma',
  'menu.settings': 'Configurações',
  'menu.settingsHint': 'Escala, acessibilidade e mais',
  'menu.soon': 'em breve',

  'theme.light': 'Claro',
  'theme.dark': 'Escuro',
  'theme.system': 'Sistema',

  'settings.title': 'Configurações',
  'settings.tab.profile': 'Perfil',
  'settings.subsections': 'Seções do perfil',
  'settings.profile.basics': 'Perfil',
  'settings.profile.cv': 'Currículo',
  'settings.profile.cvData': 'Dados',
  'settings.profile.cvRole': 'Cargo',
  'settings.profile.cvExtra': 'Extras',
  'settings.profile.search': 'Busca',
  'settings.profile.sources': 'Fontes',
  'settings.profile.test': 'Autoconhecimento',
  'settings.profile.account': 'Conta',
  'settings.profile.agents': 'Agentes',
  'settings.profile.privacy': 'Privacidade',
  'settings.privacyNote':
    'Nada do que você escreve aqui sai do seu navegador, a menos que ative a sincronização da conta.',

  'settings.privacy.zdr.label': 'Modo ZDR: nada opcional sai deste navegador',
  'settings.privacy.zdr.hint':
    'Desliga e bloqueia os interruptores de baixo. A busca, o perfil e as ofertas continuam funcionando igual: só o opcional deixa de viajar. Ao sair do modo volta o que você tinha escolhido.',
  'settings.privacy.zdr.locked':
    'Os interruptores ficam bloqueados enquanto o modo ZDR estiver ativo.',
  'settings.privacy.stats.label': 'Estatísticas anônimas de uso',
  'settings.privacy.stats.hint':
    'Uma vez por dia, seu nível de escolaridade e quantos títulos, cursos, vagas salvas e candidaturas você tem. Enquanto navega, o cargo que procura, os filtros que usa e a quais anúncios deu “Candidatar-me”. Sem nome, sem identificador e sem o texto que você escreve.',
  'settings.privacy.stats.sends': 'Vai em lote e com o dia, nunca a hora.',
  'settings.privacy.stats.loses':
    'Se desligar, o JobIt deixa de saber quais cargos são buscados e quais nunca aparecem: nem o resumo nem os eventos saem.',
  'settings.privacy.sync.label': 'Sincronizar com a sua conta',
  'settings.privacy.sync.hint':
    'Leva vagas salvas, candidaturas, preferências, fontes e perfil de um navegador para o outro. O servidor guarda um JSON opaco que não interpreta.',
  'settings.privacy.sync.sends':
    'Enquanto estiver ligado, este navegador lê e escreve na sua conta.',
  'settings.privacy.sync.loses':
    'Se desligar, este navegador não lê nem escreve nada na sua conta. O que já está guardado lá se apaga em Conta e sincronização.',
  'settings.privacy.feeds.label': 'Ler as suas fontes próprias',
  'settings.privacy.feeds.hint':
    'As fontes que você adicionou são pedidas pelo navegador direto ao servidor delas: esse servidor vê que alguém da sua conexão as pediu.',
  'settings.privacy.feeds.sends':
    'São pedidas ao abrir o painel, nunca pela API do JobIt.',
  'settings.privacy.feeds.loses':
    'Se desligar, as fontes ficam salvas mas as ofertas delas não aparecem no painel.',
  'settings.privacy.ranking.label': 'Ordenar a lista com o seu perfil',
  'settings.privacy.ranking.hint':
    'Para colocar primeiro o que serve para você, a consulta leva seu nível de escolaridade, seus anos de experiência e o salário que procura. Vai sem conta e sem identificador.',
  'settings.privacy.ranking.sends':
    'Viajam o nível de escolaridade, os anos e o salário desejado.',
  'settings.privacy.ranking.loses':
    'Se desligar, a lista é ordenada por data e não por encaixe. O resto da busca não muda.',
  'settings.privacy.links.label': 'Ler os sites que você vincula',
  'settings.privacy.links.hint':
    'Se você marcar um link do perfil com “que o JobIt leia”, o conteúdo público dele é consultado para sugerir dados. O GitHub é consultado direto do seu navegador e vê a sua conexão; o seu site é pedido pela API do JobIt, que lê a página e não guarda nada.',
  'settings.privacy.links.sends':
    'Só se lê o link que você marcou, e só quando toca em “Ler agora”.',
  'settings.privacy.links.loses':
    'Se desligar, os links ficam salvos, mas nenhum é lido nem se sugerem dados.',
  'settings.privacy.showPayload': 'Ver exatamente o que é enviado',
  'settings.privacy.syncBlocked':
    'A privacidade desliga isso neste navegador: ative em Configurações → Privacidade.',
  'settings.privacy.policy': 'Política de privacidade',
  'settings.privacy.terms': 'Termos do serviço',
  'settings.lead': 'Seu perfil, como você busca e como o app aparece.',
  'settings.sections': 'Seções de Configurações',
  'settings.tab.appearance': 'Aparência',
  'settings.tab.language': 'Idioma',
  'settings.tab.accessibility': 'Acessibilidade',
  'settings.profile.title': 'Perfil e configurações',
  'settings.profile.hint':
    'Seu perfil, seu currículo, o que você procura, as fontes, sua conta e a privacidade.',
  'settings.language.hint':
    'O idioma da interface. As vagas aparecem no idioma em que foram publicadas.',
  'settings.language.group': 'Interface',
  'settings.theme.title': 'Tema',
  'settings.theme.hint': 'Claro ou escuro, ou o que o seu dispositivo usar.',
  'settings.theme.group': 'Aspecto',
  'settings.scale.title': 'Escala',
  'settings.scale.hint':
    'Aumenta ou diminui o texto e tudo o que se mede por ele: botões, cartões e espaços.',
  'settings.scale.group': 'Tamanho',
  'settings.a11y.hint':
    'Somam ao que o seu sistema operacional já pede, nunca tiram.',
  'settings.a11y.motion': 'Reduzir movimento',
  'settings.a11y.motionHint':
    'Sem animações nem transições: o que muda aparece de uma vez.',
  'settings.a11y.contrast': 'Alto contraste',
  'settings.a11y.contrastHint':
    'Texto, bordas e links mais marcados, no tema claro e no escuro.',
  'settings.a11y.links': 'Sublinhar links',
  'settings.a11y.linksHint':
    'Todos os links ficam sublinhados, não só os de um parágrafo.',
  'skills.label': 'Habilidades',
  'skills.placeholder': 'Busque: Excel, inglês, React, atendimento ao cliente…',
  'skills.hint':
    'As do seu CV e dos seus cursos já vêm carregadas: remova as que não servem. Servem para dizer, em cada oferta, o que ela pede que você já tem. Ficam neste navegador.',
  'recommend.why': 'Por que recomendamos',
  'recommend.missing': 'O que falta para você',
  'recommend.cardLabel': 'Por que é para você',
  'duration.month': '1 mês',
  'duration.months': '{n} meses',
  'duration.year': '1 ano',
  'duration.years': '{n} anos',
  'duration.label': 'Duração: {duration}',
  'duration.ends': 'Termina em {date} se você começar hoje',
  'duration.range': 'Terminaria entre {from} e {to}',
  'map.label': 'Mapa do local de trabalho',
  'map.zoomIn': 'Aumentar',
  'map.zoomOut': 'Diminuir',

  /* Interfaz: el resto del CV, el perfil y el onboarding. */
  'selftest.time.measured': 'Cerca de {min} min (média de {n} pessoas)',
  'selftest.time.estimated': 'Cerca de {min} min, aproximado',
  'selftest.intro.lead':
    '{count} frases. {time}. Você avalia o quanto cada uma te descreve e, no final, vê cinco traços com uma leitura em linguagem simples e as áreas do painel que costumam combinar com você.',
  'selftest.entry.title': 'Teste de autoconhecimento profissional',
  'selftest.entry.lead':
    '{count} frases. {time}. As respostas ficam neste navegador e não são enviadas para lugar nenhum.',
  'onboarding.welcome.title': 'Bem-vindo ao JobIt',
  'onboarding.welcome.lead':
    'Reunimos em um só lugar as vagas de emprego do Uruguai, de todas as áreas e de todos os portais, com e sem experiência.',
  'onboarding.welcome.privacyLead': 'O que você fizer aqui',
  'onboarding.welcome.privacyStrong': 'não é enviado para nenhuma nuvem',
  'onboarding.welcome.privacyRest':
    '. Buscar emprego não pede conta nem senha: tudo fica salvo neste navegador e as empresas não veem nada disso. A conta pede uma única coisa, publicar um serviço, e serve para poder editá-lo depois.',
  'onboarding.welcome.zdr': 'Modo ZDR desde o começo',
  'onboarding.welcome.zdrHint':
    'Deixa tudo o que é opcional desligado e bloqueado: sem estatísticas, sem sincronização e sem dados do perfil na consulta. Muda quando quiser em Configurações → Privacidade.',
  'onboarding.welcome.cta': 'Entendi, vamos lá',
  'onboarding.setup.title': 'Vamos montar sua lista',
  'onboarding.setup.lead':
    'Um minuto de perguntas e a lista sai ordenada para você já na primeira vez. Se você tiver o currículo à mão, a gente lê e pula metade das perguntas.',
  'onboarding.setup.promise1':
    'Nenhuma resposta é obrigatória: você pode pular e completar depois.',
  'onboarding.setup.promise2':
    'Nada é descartado por não combinar: o que se encaixa sobe e o resto desce.',
  'onboarding.setup.promise3':
    'Tudo pode ser mudado quando quiser em Preferências.',
  'onboarding.setup.cvTitle': 'Envie seu currículo e a gente preenche isso',
  'onboarding.setup.answerMyself': 'Prefiro responder eu mesmo',
  'onboarding.setup.skip': 'Ver as vagas sem configurar',
  'onboarding.waiting': 'Carregando as áreas e as regiões do momento…',
  'onboarding.studies.title': 'O que você estudou?',
  'onboarding.studies.hint':
    'Ajuda a baixar as vagas que pedem mais do que você tem e a subir as que combinam com você.',
  'onboarding.studies.level': 'Nível de escolaridade',
  'onboarding.studies.degrees': 'Formações',
  'onboarding.studies.degreesPlaceholder':
    'Busque sua formação: ensino médio, UTU, graduação…',
  'onboarding.skills.title': 'E o que você sabe fazer?',
  'onboarding.skills.hint':
    'Cursos, certificações e carteiras profissionais contam tanto quanto um diploma em muitos anúncios.',
  'onboarding.skills.courses': 'Cursos e certificações',
  'onboarding.skills.coursesPlaceholder':
    'Busque: inglês, Excel, habilitação de motorista, primeiros socorros…',
  'onboarding.skills.noExperience':
    'Perfeito: as vagas marcadas “sem experiência” vão ficar no topo.',
  'onboarding.profile.title': 'Seu perfil',
  'onboarding.profile.hint':
    'Opcional. Nome, região, idiomas e o cargo que você procura; você pode mudar depois em Dados e Cargo.',
  'onboarding.areas.title': 'Em que você gostaria de trabalhar?',
  'onboarding.areas.hint':
    'Toque uma vez para priorizar a área, outra para ocultá-la por completo.',
  'onboarding.areas.detected': 'Detectamos experiência nestas áreas',
  'onboarding.areas.stanceHint':
    'Escolha as que te interessam. As ocultas não voltam a aparecer na lista.',
  'onboarding.areas.group': 'Áreas',
  'onboarding.order.title': 'Qual você prefere?',
  'onboarding.order.hint':
    'A primeira pesa mais que a segunda, e assim por diante.',
  'onboarding.order.empty': 'Escolha mais de uma área para poder ordená-las.',
  'onboarding.order.group': 'Sua ordem de preferência',
  'onboarding.where.title': 'Onde você pode trabalhar?',
  'onboarding.where.hint':
    'A região ordena a lista; só o que você ocultar fica de fora.',
  'onboarding.where.detected': 'Seu departamento e os vizinhos',
  'onboarding.where.stanceHint':
    'Priorize seu departamento e tire os que ficam longe.',
  'onboarding.where.group': 'Região',
  'onboarding.pay.title': 'Quanto você precisa ganhar?',
  'onboarding.pay.hint':
    'As vagas que não chegam ao valor descem, e as que não informam salário você pode manter ou tirar.',
  'onboarding.shape.title': 'Como você quer trabalhar?',
  'onboarding.shape.hint': 'A última antes do resumo.',
  'onboarding.shape.modes': 'Modalidade',
  'onboarding.shape.jobTypes': 'Jornada',
  'onboarding.shape.levels': 'Nível do cargo',
  'onboarding.mode.onsite': 'Presencial',
  'onboarding.mode.remote': 'Remoto',
  'onboarding.mode.hybrid': 'Híbrido',
  'onboarding.jobType.full': 'Jornada completa',
  'onboarding.jobType.part': 'Meio período',
  'onboarding.jobType.internship': 'Estágio',
  'onboarding.level.entry': 'Júnior',
  'onboarding.level.mid': 'Pleno',
  'onboarding.level.senior': 'Sênior',
  'onboarding.education.none': 'Sem estudos formais',
  'onboarding.education.primary': 'Fundamental',
  'onboarding.education.secondaryBasic': 'Fundamental II',
  'onboarding.education.secondary': 'Ensino médio',
  'onboarding.education.technical': 'Técnico ou superior curto',
  'onboarding.education.university': 'Superior',
  'onboarding.education.postgrad': 'Pós-graduação',
  'onboarding.test.title': 'Teste de autoconhecimento ({min} min)',
  'onboarding.test.hint':
    'Melhora suas recomendações. Você pode fazer agora ou depois.',
  'onboarding.test.body':
    '{count} frases. {time}. Com as respostas ajustamos suas recomendações.',
  'onboarding.test.done':
    'Você já fez o teste de autoconhecimento. Os resultados já ordenam suas recomendações.',
  'onboarding.test.now': 'Fazer agora',
  'onboarding.test.later': 'Mais tarde',
  'onboarding.summary.title': 'Assim vai ficar sua lista',
  'onboarding.summary.hint':
    'Confira se é o que você queria. Dá para mudar quando quiser em Preferências.',
  'onboarding.summary.empty':
    'Você não preencheu nada, então vai ver todas as vagas ordenadas por data. Pode completar quando quiser em Preferências.',
  'onboarding.summary.first': 'Primeiro, vagas de {areas}.',
  'onboarding.summary.near': 'Perto de {zones}.',
  'onboarding.summary.salary': 'Mirando em $ {amount} ou mais por mês.',
  'onboarding.summary.education': 'Compatível com o que pede um nível {level}.',
  'onboarding.summary.noExperience':
    'Priorizando as que não pedem experiência.',
  'onboarding.summary.hiddenOne': 'E sem a área ou a região que você tirou.',
  'onboarding.summary.hiddenMany':
    'E sem as {n} áreas e regiões que você tirou.',
  'onboarding.done.answered': 'Pronto, sua lista está montada',
  'onboarding.done.empty': 'Pronto, vamos para as vagas',
  'onboarding.done.allOffers':
    'Você vai ver todas as vagas, da mais nova para a mais antiga.',
  'onboarding.step.counter': 'Passo {index} de {total}',
  'onboarding.step.skip': 'Pular',
  'onboarding.step.back': 'Voltar',
  'onboarding.step.next': 'Próximo',
  'onboarding.step.seeMine': 'Ver minhas vagas',
  'onboarding.step.seeOffers': 'Ver as vagas',
  'onboarding.step.more': 'Continue descendo, tem mais',
  'onboarding.cv.missed':
    'Do arquivo não saiu nada para a lista, então seguimos com as perguntas. Você pode tentar outro arquivo de novo em Perfil.',
  'onboarding.cv.answered':
    'Seu currículo já respondeu {questions}, então pulamos essas. O que foi carregado continua editável em Perfil e em Preferências.',
  'onboarding.cv.one': 'uma pergunta',
  'onboarding.cv.many': '{n} perguntas',
  'onboarding.perfil.name': 'Seu nome',
  'onboarding.perfil.nameHint':
    'Como você assina uma candidatura. Pode deixar em branco.',
  'onboarding.perfil.department': 'Departamento',
  'onboarding.perfil.city': 'Cidade ou bairro',
  'onboarding.perfil.cityHint': 'Bairro ou cidade. Não coloque seu endereço.',
  'onboarding.perfil.role': 'Cargo que você procura',
  'onboarding.perfil.roleHint': 'Com isso o painel filtra pelo título.',
  'onboarding.perfil.rolePlaceholder': 'Caixa, desenvolvedora, motorista…',
  'onboarding.perfil.languages': 'Idiomas',
  'priority.up': 'Subir {label}',
  'priority.down': 'Descer {label}',
  'priority.remove': 'Remover {label}',
  'salary.title': 'Salário pretendido',
  'salary.min': 'Salário mínimo',
  'salary.max': 'Salário máximo',
  'salary.noCap': 'sem limite',
  'salary.to': 'a',
  'salary.includeUnknown':
    'Incluir vagas sem salário publicado (são a maioria).',
  'experience.title': 'Anos de experiência',
  'experience.none': 'Nenhum',
  'experience.one': '1 ano',
  'experience.years': '{n} anos',
  'experience.max': '{n} ou mais',
  'languages.remove': 'Remover {name}',
  'languages.level': 'Nível de {name}',
  'languages.full': 'Você já colocou {max} idiomas, que é o máximo.',
  'languages.other': 'Outro idioma',
  'languages.add': 'Adicionar',
  'language.level.basic': 'Básico',
  'language.level.intermediate': 'Intermediário',
  'language.level.advanced': 'Avançado',
  'language.level.native': 'Nativo',
  'links.add': 'Adicionar',
  'links.error.duplicate': 'Esse link já foi adicionado.',
  'links.error.url':
    'Esse link não parece um endereço da web. Exemplo: github.com/seu-usuario',
  'links.error.username':
    'Esse usuário não é válido. Use letras, números, ponto, hífen ou sublinhado.',
  'links.full': 'Você já colocou {max} links, que é o máximo.',
  'links.kind.other': 'Outro',
  'links.kind.portfolio': 'Portfólio ou site',
  'links.link': 'Link',
  'links.linkPlaceholder': 'Cole o link completo',
  'links.more': 'Mais',
  'links.moreNetworks': 'Mais redes',
  'links.network': 'Rede',
  'links.remove': 'Remover {label} {link}',
  'links.user': 'Usuário',
  'links.usernamePlaceholder': 'seu-usuario',
  'links.read.optIn': 'Que o JobIt leia este site para sugerir dados do perfil',
  'links.read.optIn.github':
    'A API pública do GitHub é consultada do seu navegador, sem conta: o GitHub vê a sua conexão. Nada é guardado no JobIt.',
  'links.read.optIn.site':
    'O seu navegador pede a página à API do JobIt, que a lê por você e devolve só nome, cargo, cidade e links. Nada é guardado.',
  'links.read.notice':
    'Só se leem os links que você marcou, e só quando toca em “Ler agora”. O que se lê é sugerido dado a dado: nada muda no seu perfil até você aceitar, e o que foi lido não é guardado.',
  'links.read.off':
    'A leitura de links está desligada em Configurações → Privacidade.',
  'links.read.zdr':
    'O modo ZDR bloqueia a leitura de links. Desligue em Configurações → Privacidade.',
  'links.read.toggle': 'Que o JobIt leia',
  'links.read.now': 'Ler agora',
  'links.read.reading': 'Lendo…',
  'links.read.nothing': 'Não há nada novo para sugerir deste site.',
  'links.read.via.github': 'API pública do GitHub, do seu navegador',
  'links.read.via.site': 'Pela API do JobIt, sem guardar nada',
  'links.read.linkedin':
    'O LinkedIn não pode ser lido: não tem API aberta e o JobIt não faz scraping. Entre no seu perfil, “Mais” → “Salvar em PDF”, e envie esse arquivo em Importar CV.',
  'links.read.linkedinGo': 'Ir para Importar CV',
  'links.read.proposals': 'Sugestões',
  'links.read.proposalsHint':
    'Aceite ou descarte cada uma. Aceitar só muda esse dado.',
  'links.read.current': 'Agora: {value}',
  'links.read.accept': 'Aceitar',
  'links.read.discard': 'Descartar',
  'links.read.field.name': 'Nome',
  'links.read.field.role': 'Cargo',
  'links.read.field.place': 'Onde você mora',
  'links.read.field.link': 'Link',
  'links.read.field.skill': 'Habilidade',
  'links.read.error.off':
    'A leitura está desligada para este link ou em Privacidade.',
  'links.read.error.unreadable': 'Este link não pode ser lido.',
  'links.read.error.notfound': 'O GitHub não encontrou esse usuário.',
  'links.read.error.rate':
    'O GitHub pausou os pedidos da sua conexão por um tempo. Tente mais tarde.',
  'links.read.error.blocked':
    'Esse site não é público: o JobIt só lê páginas da internet aberta.',
  'links.read.error.invalid':
    'Esse endereço não pode ser lido. Tem que ser uma página http ou https pública.',
  'links.read.error.unreachable': 'Não foi possível abrir esse site.',
  'links.read.error.not_html': 'Esse link não é uma página web.',
  'links.read.error.timeout': 'O site demorou demais para responder.',
  'links.read.error.network':
    'Não foi possível ler. Verifique a conexão e tente de novo.',
  'combobox.max': 'Você chegou ao máximo de {max}',
  'stance.wanted': 'Você quer: toque para ocultar',
  'stance.hidden': 'Oculta: toque para mostrar de novo',
  'stance.neutral': 'Toque para priorizar',
  'stance.others': 'Os demais',
  'mcp.tool.search': 'Buscar vagas filtradas e paginadas.',
  'mcp.tool.job': 'Uma vaga completa, com a descrição.',
  'mcp.tool.market': 'O painel resumido.',
  'mcp.tool.filters': 'Áreas, departamentos e fontes.',
  'mcp.intro':
    'Conecte seu agente ao JobIt pelo MCP para que ele busque vagas, veja uma ficha completa ou peça o resumo do mercado sem abrir a busca.',
  'mcp.oneClick': 'Conectar com um clique',
  'mcp.addTo': 'Adicionar ao {client}',
  'mcp.copied': 'Copiado',
  'mcp.copy': 'Copiar',
  'mcp.copyUrl': 'Copiar URL',
  'mcp.copyConfig': 'Copiar a configuração',
  'mcp.copyCommand': 'Copiar o comando',
  'mcp.claudeNote':
    'O Claude não tem link de instalação: ao tocar em «Claude» a URL é copiada e abre-se Configurações de conectores. Ali, escolha «Adicionar conector personalizado» e cole.',
  'mcp.claudeCode': 'Para o Claude Code, um comando no terminal.',
  'mcp.manual': 'Configuração manual',
  'mcp.byUrl': 'Conectar por URL',
  'mcp.byUrlHint':
    'Cole isto na configuração de servidores MCP do seu cliente (Claude, Cursor, …) e reinicie. Não precisa clonar nada.',
  'mcp.local': 'Rodar na sua máquina',
  'mcp.localHint':
    'Para quem prefere o servidor local por stdio. Requer Bun e o repositório clonado; ajuste o caminho. Aponta para esta mesma API.',
  'mcp.tools': 'O que pode fazer',
  'mcp.readOnly':
    'Somente leitura: o agente não escreve nada nem mexe no que está salvo neste navegador.',
  'mcp.github': 'Ver o servidor MCP no GitHub',

  /* CV: lectura y revisión en el onboarding y en Perfil. */
  'cv.title': 'Importar seu currículo',
  'cv.explainBefore': 'Eu leio o arquivo',
  'cv.explainHere': 'neste navegador',
  'cv.explainAfter':
    ' e procuro seus títulos, cursos e anos de experiência{extra}. Não é enviado para lugar nenhum. Seu perfil do LinkedIn também serve: abra-o, “Mais” → “Salvar como PDF”, e envie esse arquivo.',
  'cv.extraLinks': ', idiomas e links',
  'cv.pick': 'Escolher arquivo (PDF ou texto)',
  'cv.addToProfile': 'Adicionar ao meu perfil',
  'cv.notLeft': 'O arquivo não sai do seu navegador',
  'cv.found': 'Encontrei {n} coisas',
  'cv.none': 'Não encontrei nada da lista',
  'cv.discard': 'Descartar a leitura',
  'cv.tapHint':
    'Toque para tirar o que não corresponde, ou “Algo está errado” para corrigir aqui. Soma-se ao seu perfil, não o substitui.',
  'cv.fixDone': 'Pronto',
  'cv.fixOpen': 'Algo está errado',
  'cv.fixAria.open': 'Pronto com {title}',
  'cv.fixAria.closed': 'Algo está errado em {title}',
  'cv.corrected': '· corrigido',
  'cv.fixNote': 'O que você deixar aqui é o que se soma ao seu perfil.',
  'cv.beat.uploading': 'Enviando arquivo…',
  'cv.beat.analyzing': 'Analisando o currículo…',
  'cv.beat.answered': 'Currículo analisado',
  'cv.error.scanned':
    'Quase não foi possível ler texto. Se o PDF for uma foto digitalizada, exporte-o de novo como PDF de texto.',
  'cv.error.nothing':
    'O arquivo foi lido, mas não reconheci títulos nem cursos da lista. Você pode adicioná-los manualmente.',
  'cv.error.open':
    'Não foi possível abrir o arquivo. Tente um PDF de texto ou um .txt.',
  'cv.error.size':
    'O arquivo tem mais de 8 MB. Tente só o currículo, sem anexos.',
  'cv.group.place': 'Localização',
  'cv.group.education': 'Nível de escolaridade',
  'cv.group.degrees': 'Formações',
  'cv.group.courses': 'Cursos e certificações',
  'cv.group.experience': 'Anos de experiência',
  'cv.group.languages': 'Idiomas',
  'cv.group.links': 'Web e redes',
  'cv.group.categories': 'Áreas sugeridas',
  'cv.degreesPlaceholder': 'Busque sua formação: ensino médio, UTU, graduação…',
  'cv.coursesPlaceholder':
    'Busque: inglês, Excel, habilitação, primeiros socorros…',
  'cv.noExperience': 'Sem experiência',
  'changelog.title': 'Novidades do JobIt',
  'changelog.lead': 'O que mudou em cada versão e onde testar.',
  'changelog.where': 'Onde testar',
  'changelog.try': 'Testar',
  'changelog.new': 'Novo',
  'changelog.unseen': 'Tem novidades',
  'changelog.agent.title': 'Leve para o seu agente',
  'changelog.agent.lead':
    'A mesma busca do JobIt dentro do Claude, Cursor ou VS Code: por MCP e sem conta.',

  'changelog.v0400.title': 'Seu perfil, a partir do seu GitHub ou site',
  'changelog.v0400.summary':
    'Marque um link do GitHub ou do portfólio com “que o JobIt leia” e sugerimos seu nome, cargo, local, links e habilidades. Você aceita ou descarta cada dado; nada muda sozinho e o que foi lido não é guardado. O LinkedIn continua pelo PDF em Importar CV.',
  'changelog.v0400.note':
    'O GitHub é consultado pela API pública do seu navegador; o seu site é lido por um proxy da API com defesa SSRF (só http/https públicos, IPs e redirecionamentos verificados, limite de tamanho e de tempo). Nova categoria de privacidade “links”, bloqueada pelo ZDR.',
  'changelog.v0400.check':
    'Em Perfil → CV → Dados, adicione um link do GitHub marcando a caixa de leitura e toque em “Ler agora”. Veja também o novo interruptor em Privacidade.',
  'changelog.v0300.title': 'Seus dados, interruptor por interruptor',
  'changelog.v0300.summary':
    'Configurações → Privacidade mostra tudo o que é opcional e sai do seu navegador, com um interruptor por categoria e o que você perde ao desligar. E um modo ZDR que desliga e bloqueia tudo, oferecido também na chegada.',
  'changelog.v0300.note':
    'A decisão vive em um único módulo e todos os envios consultam antes: estatísticas, sincronização, fontes próprias e o perfil na consulta. Um envio desligado não chega a fazer o pedido.',
  'changelog.v0300.check':
    'Abra Privacidade, ative o modo ZDR e veja como ficam os interruptores.',

  'changelog.v0291.title': 'A aba diz JobIt',
  'changelog.v0291.summary':
    'Com o app aberto, a aba do navegador não carrega mais o título longo: diz JobIt. As páginas que se compartilham e se indexam seguem com o título descritivo.',
  'changelog.v0291.note':
    'O título longo fica nas páginas que serve a API, que são as que lê um buscador; o casco do app é só para quem já está dentro.',
  'changelog.v0291.check': 'Olhe a aba do navegador: diz JobIt e cabe inteira.',

  'changelog.v0290.title': 'O changelog, aqui dentro',
  'changelog.v0290.summary':
    'Cada versão do JobIt fica registrada com o que traz e onde testar. O que chegou depois da sua última visita aparece marcado, e daqui você também conecta um agente.',
  'changelog.v0290.note':
    'As entradas são dados tipados: o check do repositório exige que a versão do package.json tenha a sua e que cada destino exista.',
  'changelog.v0290.check':
    'Você está aqui. No desenvolvimento, escolha uma versão anterior e toque em «Testar».',

  'changelog.v0270.title': 'JobIt no iPhone',
  'changelog.v0270.summary':
    'Instalado como app web respeita a ilha e a borda do iPhone. O onboarding monta o perfil e oferece o teste, as redes carregam com o seu usuário e o servidor MCP é adicionado em um clique.',
  'changelog.v0270.note':
    'Os HTML levam viewport-fit=cover e a barra e o conteúdo respeitam a safe area; o onboarding e a importação do CV passaram para o dicionário.',
  'changelog.v0270.check':
    'Abra Configurações → Agentes e teste «Adicionar ao Cursor» ou copie a URL do servidor.',

  'changelog.v0280.title': 'Cada oferta sabe onde fica',
  'changelog.v0280.summary':
    'A localização das ofertas é resolvida com Google Places ou Serper, por empresa ou por endereço: a zona vem do anúncio e não do texto livre.',
  'changelog.v0280.note':
    'A chave fica no servidor e o worker guarda o que resolveu para não repetir consultas.',
  'changelog.v0280.check':
    'Filtre Ofertas por zona e veja como elas se ordenam.',

  'changelog.v0240.title': 'Descrição legível e o encaixe à vista',
  'changelog.v0240.summary':
    'A página da oferta e o modal mostram a descrição com formatação e somam «Onde você encaixa», comparando a oferta com o seu perfil sem sair da página.',
  'changelog.v0240.note':
    'A ilha do encaixe é montada com o manifest do Vite; sem ele a página sai igual, sem a ilha.',
  'changelog.v0240.check':
    'Abra uma oferta com o perfil preenchido e veja o bloco do encaixe.',

  'changelog.v0230.title': 'Onde se trabalha, quanto dura e quais leis valem',
  'changelog.v0230.summary':
    'Endereço e horário saem do texto da oferta, o lugar linka para o OpenStreetMap, o cargo mostra sua duração e as leis citadas levam ao texto no IMPO.',
  'changelog.v0230.note':
    'Leis sem ano ficam sem link: o endereço do IMPO precisa do ano.',
  'changelog.v0230.check':
    'Abra uma oferta com endereço e veja o bloco «Onde se trabalha».',

  'changelog.v0220.title': 'A página da oferta se lê como página',
  'changelog.v0220.summary':
    'Cabeçalho com empresa, lugar e data; os chips do mural; salário e encerramento em destaque; os requisitos na própria caixa e o botão de se candidatar fixo embaixo.',
  'changelog.v0220.note':
    'A capa também ficou mais leve na auditoria do PageSpeed.',
  'changelog.v0220.check': 'Abra qualquer oferta desde Ofertas.',
}
