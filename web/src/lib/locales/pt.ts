import type { Messages } from './es.ts'

/** Parcial a propósito: lo que falta cae al español (`translate`). */
export const pt: Partial<Messages> = {
  'island.tagline': 'Vagas de emprego no Uruguai',
  'island.news': 'Novidades',
  'island.help': 'Ajuda',
  'island.filters': 'Filtros',
  'island.preferences': 'Preferências',
  'island.menu': 'Menu',
  'island.menuLabel': 'Menu: preferências, novidades e ajuda',
  'island.beta': 'O JobIt está em beta: o que você vê pode mudar.',
  'island.publish': 'Contratando? Publique grátis',

  'menu.theme': 'Tema',
  'menu.language': 'Idioma',
  'menu.pages': 'Páginas',
  'menu.more': 'Mais',
  'menu.settings': 'Configurações',
  'menu.settingsHint': 'Escala, acessibilidade e mais',
  'menu.newsHint': 'O que combina com você e o que vem aí',
  'menu.helpHint': 'Como buscar, atalhos e o que há em cada seção',
  'menu.business': 'Empreendedores',
  'menu.businessHint': 'Impostos, dólar e salários por área',
  'menu.beta': 'Beta',
  'menu.feedback': 'Enviar feedback',
  'menu.feedbackHint': 'Problemas, ideias ou comentários',
  'menu.install': 'Instalar o JobIt',
  'menu.installHint': 'Fica como um app, com seu ícone.',
  'menu.installDone': 'Pronto, o JobIt ficou instalado.',
  'menu.soon': 'em breve',

  'header.nav': 'Navegação principal',
  'header.search': 'Buscar vagas',
  'header.companies': 'Empresas',
  'header.publish': 'Publicar vagas',
  'header.home': 'JobIt — Buscar vagas',
  'header.count': '{offers} hoje',
  'header.viewPage': 'Ver minha página',
  'a11y.skip': 'Pular para o conteúdo',

  'footer.promise':
    'O buscador de vagas do Uruguai para quem procura o primeiro emprego.',
  'footer.zeroData':
    'Buscar trabalho não deixa nada no servidor: sem IP, sem histórico, sem conta.',
  'footer.credit': '© {year} JobIt · um produto da WeFaber',
  'footer.col.search': 'Buscar trabalho',
  'footer.search.offers': 'Buscar vagas',
  'footer.search.where': 'Onde procurar trabalho',
  'footer.search.market': 'Mercado',
  'footer.search.news': 'Novidades',
  'footer.col.companies': 'Empresas',
  'footer.companies.directory': 'Diretório',
  'footer.companies.publish': 'Publicar vagas',
  'footer.companies.business': 'Empreender no Uruguai',
  'footer.companies.panel': 'Entrar no painel',
  'footer.companies.services': 'Serviços e ofícios',
  'footer.col.jobit': 'JobIt',
  'footer.jobit.about': 'O que é o JobIt',
  'footer.jobit.agents': 'MCP para agentes',
  'footer.jobit.privacy': 'Privacidade',
  'footer.jobit.terms': 'Termos',
  'footer.jobit.contact': 'Contato',
  'footer.legalNav': 'WeFaber',
  'footer.legal.design': 'Design',
  'footer.legal.press': 'Imprensa',
  'footer.legal.investors': 'Investidores',

  'theme.light': 'Claro',
  'theme.dark': 'Escuro',
  'theme.system': 'Sistema',

  'settings.title': 'Configurações',
  'settings.nav': 'Grupos de Configurações',
  'settings.navInPage': 'Neste grupo',
  'settings.back': 'Voltar às vagas',
  'settings.group.about': 'Sobre você',
  'settings.group.looking': 'O que você busca',
  'settings.group.self': 'Autoconhecimento',
  'settings.group.account': 'Conta e privacidade',
  'settings.group.app': 'Este app',
  'settings.app.title': 'Este app',
  'settings.app.hint': 'Como o JobIt aparece e se move neste dispositivo.',
  'settings.card.perfil': 'Dados básicos',
  'settings.card.perfilHint':
    'Seus estudos e sua experiência: ordenam a lista e avisam quando uma vaga pede mais.',
  'settings.card.cv': 'Seu currículo',
  'settings.card.cvHint':
    'Importe um currículo que você já tenha: ele é lido no seu navegador e você escolhe o que é usado.',
  'settings.card.cvData': 'Seus dados',
  'settings.card.cvDataHint':
    'Foto, onde você mora e idiomas. Ficam neste navegador.',
  'settings.card.cvLinks': 'Suas redes',
  'settings.card.cvLinksHint':
    'Os links só são lidos se você os marcar, e só quando você quiser.',
  'settings.card.cvExtra': 'Referências e mais',
  'settings.card.cvExtraHint': 'Referências e, se quiser, deficiência.',
  'settings.card.buscojobs': 'Copiar para o BuscoJobs',
  'settings.card.buscojobsHint':
    'Seu perfil na ordem dos formulários deles, para colar campo por campo.',
  'settings.card.cvRole': 'O cargo que você busca',
  'settings.card.cvRoleHint':
    'O painel usa isso para filtrar e ordenar as vagas.',
  'settings.card.search': 'Preferências de busca',
  'settings.card.searchHint':
    'Como a lista é ordenada e quais áreas e regiões interessam a você.',
  'settings.card.sources': 'Fontes',
  'settings.card.sourcesHint':
    'De onde vêm as vagas, e fontes próprias se você quiser somar uma.',
  'settings.card.test': 'Autoconhecimento',
  'settings.card.account': 'Conta e sincronização',
  'settings.card.accountHint':
    'É a única coisa do app que vive no servidor, e é opcional.',
  'settings.card.devices': 'Dispositivos',
  'settings.card.agents': 'Agentes',
  'settings.card.agentsHint':
    'Conecte um agente (Claude, Cursor ou qualquer cliente MCP) à busca.',
  'settings.card.privacy': 'Privacidade e exclusão',
  'settings.card.privacyHint':
    'O que é guardado, o que é compartilhado e como apagar tudo.',
  'settings.card.ai': 'Chaves de IA',
  'settings.card.aiHint':
    'Use sua própria chave para os recursos de IA, sem consumir a do JobIt. Fica só neste navegador.',
  'settings.privacyNote':
    'Nada do que você escreve aqui sai do seu navegador, a menos que ative a sincronização da conta.',
  'settings.ai.localOnly':
    'As chaves ficam só neste navegador: não são sincronizadas nem guardadas no servidor. Viajam em cada pedido para usar naquela chamada e não são registradas em logs.',
  'settings.ai.anthropic': 'Anthropic (texto)',
  'settings.ai.anthropicHint': 'Usada no assistente de perguntas das vagas.',
  'settings.ai.elevenlabs': 'ElevenLabs (voz)',
  'settings.ai.elevenlabsHint': 'Usada nos recursos com voz quando você pedir.',
  'settings.ai.placeholder': 'Cole sua chave aqui',
  'settings.ai.stored': 'Guardada neste navegador.',
  'settings.ai.notStored': 'Sem chave: usa a que a vaga tiver.',
  'settings.ai.saving': 'Salvando…',
  'settings.ai.saved': 'Salvo.',
  'settings.ai.invalid': 'A chave não tem um formato válido.',
  'settings.ai.storageError': 'Não foi possível salvar neste navegador.',
  'settings.ai.retry': 'Tentar de novo',
  'settings.ai.remove': 'Remover chave',

  'settings.privacy.zdr.label':
    'Modo privado total: nada opcional sai deste navegador',
  'settings.privacy.zdr.hint':
    'Desliga e bloqueia os interruptores de baixo. A busca, o perfil e as ofertas continuam funcionando igual: só o opcional deixa de viajar. Ao sair do modo volta o que você tinha escolhido.',
  'settings.privacy.zdr.locked':
    'Os interruptores ficam bloqueados enquanto o modo privado total estiver ativo.',
  'settings.replay.title': 'Ver o onboarding de novo',
  'settings.replay.hint':
    'Percorra as perguntas de novo com seus dados atuais. Nada é apagado.',
  'settings.replay.action': 'Começar o percurso',
  'settings.privacy.stats.label': 'Estatísticas anônimas de uso',
  'settings.privacy.stats.hint':
    'Uma vez por dia, seu nível de escolaridade e quantos títulos, cursos, vagas salvas e candidaturas você tem. Enquanto navega, o cargo que procura, os filtros que usa e a quais anúncios deu “Candidatar-me”. Sem nome, sem identificador e sem o texto que você escreve.',
  'settings.privacy.stats.sends': 'Vai em lote e com o dia, nunca a hora.',
  'settings.privacy.stats.loses':
    'Se desligar, o JobIt deixa de saber quais cargos são buscados e quais nunca aparecem: nem o resumo nem os eventos saem.',
  'settings.privacy.sync.label': 'Sincronizar entre navegadores e dispositivos',
  'settings.privacy.sync.hint':
    'Leva salvas, candidaturas, preferências, fontes e perfil: pela sua conta (o servidor guarda um JSON opaco) ou entre dispositivos vinculados com um QR (o servidor só guarda um bloco criptografado que não consegue ler).',
  'settings.privacy.sync.sends':
    'Enquanto estiver ligado, este navegador lê e escreve na sua conta e nos dispositivos vinculados.',
  'settings.privacy.sync.loses':
    'Se você desligar, este navegador não lê nem escreve nada, nem na conta nem nos dispositivos vinculados, e não dá para vincular outros. O que já está guardado lá é apagado em Conta e sincronização ou em Dispositivos.',
  'settings.privacy.feeds.label': 'Ler as suas fontes próprias',
  'settings.privacy.feeds.hint':
    'As fontes que você adicionou são pedidas pelo navegador direto ao servidor delas: esse servidor vê que alguém da sua conexão as pediu. As fontes por API que você declara em Fontes (como o Treg) passam pelo proxy do JobIt, que encaminha a consulta sem guardar sua chave.',
  'settings.privacy.feeds.sends':
    'São pedidas ao abrir o painel. As de API passam pelo proxy do JobIt, sem guardar a chave; as próprias vão direto ao servidor delas.',
  'settings.privacy.feeds.loses':
    'Se desligar, as fontes ficam salvas mas as ofertas delas não aparecem no painel.',
  'settings.privacy.ranking.label': 'Ordenar a lista com o seu perfil',
  'settings.privacy.ranking.hint':
    'Para colocar primeiro o que serve para você, a consulta leva suas preferências, seu nível de escolaridade, seus anos de experiência e o salário que procura. Vai sem conta e sem identificador.',
  'settings.privacy.ranking.sends':
    'Viajam o nível de escolaridade, os anos e o salário desejado.',
  'settings.privacy.ranking.loses':
    'Se desligar, a lista é ordenada por data e não por encaixe, e você vê todas as destacadas. O resto da busca não muda.',
  'settings.privacy.links.label': 'Ler os sites que você vincula',
  'settings.privacy.links.hint':
    'Se você marcar um link do perfil com “que o JobIt leia”, o conteúdo público dele é consultado para sugerir dados. O GitHub é consultado direto do seu navegador e vê a sua conexão; o seu site é pedido pela API do JobIt, que lê a página e não guarda nada.',
  'settings.privacy.links.sends':
    'Só se lê o link que você marcou, e só quando toca em “Ler agora”.',
  'settings.privacy.links.loses':
    'Se desligar, os links ficam salvos, mas nenhum é lido nem se sugerem dados.',
  'settings.privacy.calendar.label': 'Conectar seu calendário',
  'settings.privacy.calendar.hint':
    'Se você conectar o Google Calendar ou o Outlook a partir de uma entrevista, este navegador fala direto com eles para criar o evento: o JobIt não guarda o token nem vê a conexão, e o token vive só na sessão deste navegador. Conectar é sempre uma ação sua, entrevista por entrevista.',
  'settings.privacy.calendar.sends':
    'Só quando você toca em conectar ou criar um evento, e só com essa entrevista.',
  'settings.privacy.calendar.loses':
    'Se desligar, nenhum calendário pode ser conectado: fica o arquivo .ics para baixar.',
  'settings.privacy.search.label': 'O que você escreve na busca',
  'settings.privacy.search.hint':
    'O texto que você escreve viaja como a própria busca, sem conta e sem guardar histórico: não há interruptor porque é a busca. Para a busca semântica, o servidor pede ao Cloudflare Workers AI que converta seu texto em um vetor (só o texto é enviado, nenhum dado seu) e o guarda por uma hora, indexado por um hash do texto, sem nada que o ligue a quem pediu. O mesmo vale para “Ver ofertas com isso” no seu currículo.',
  'settings.privacy.showPayload': 'Ver exatamente o que é enviado',
  'settings.privacy.syncBlocked':
    'A privacidade desliga isso neste navegador: ative em Configurações → Privacidade.',
  'settings.privacy.policy': 'Política de privacidade',
  'settings.privacy.terms': 'Termos do serviço',
  'settings.lead': 'Seu perfil, como você busca e como o app aparece.',
  'settings.tab.appearance': 'Aparência',
  'settings.tab.language': 'Idioma',
  'settings.tab.accessibility': 'Acessibilidade',
  'settings.profile.title': 'Perfil e configurações',
  'settings.profile.hint':
    'Seu perfil, seu currículo, o que você procura, as fontes, sua conta e a privacidade.',
  'settings.language.hint':
    'O idioma da interface. O inglês e o português estão em beta: a tradução está completa e seguimos revisando com quem usa. As vagas aparecem no idioma em que foram publicadas.',
  'settings.language.group': 'Interface',
  'settings.theme.title': 'Tema',
  'settings.theme.hint': 'Claro ou escuro, ou o que o seu dispositivo usar.',
  'settings.theme.group': 'Aspecto',
  'settings.scale.title': 'Escala',
  'settings.scale.hint':
    'Aumenta ou diminui o texto e tudo o que se mede por ele: botões, cartões e espaços.',
  'settings.scale.group': 'Tamanho',
  'settings.corners.group': 'Cantos',
  'settings.corners.round': 'Arredondamento comum',
  'settings.corners.apple': 'Curva da Apple',
  'settings.corners.hint':
    'Como cartões, botões e campos são arredondados. A curva da Apple é mais suave, com seus raios contínuos; navegadores que não a suportam mantêm o arredondamento comum.',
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
  'map.view': 'Como ver as vagas',
  'map.list': 'Lista',
  'map.map': 'Mapa',
  'map.a11y': 'Mapa de vagas e empresas',
  'map.area.search': 'Buscar nesta área',
  'map.area.active': 'Área do mapa',
  'map.area.clear': 'Limpar área',
  'map.near': 'Perto de mim',
  'map.near.locating': 'Buscando sua localização…',
  'map.near.clear': 'Limpar localização',
  'map.near.radius': 'Raio',
  'map.near.km': 'a menos de {km} km',
  'map.near.using':
    'Usamos sua localização só neste navegador, sem enviá-la nem guardá-la.',
  'map.near.denied':
    'Você não deu permissão de localização. Pode habilitá-la no navegador ou buscar movendo o mapa.',
  'map.near.error':
    'Não conseguimos obter sua localização. Tente de novo ou busque movendo o mapa.',
  'map.near.unavailable':
    'Este navegador não oferece localização. Busque movendo o mapa.',
  'map.km': '{km} km',
  'map.salary': 'Salário',
  'map.salary.clear': 'Limpar faixa de salário',
  'map.onMap': 'no mapa',
  'map.empty.title': 'Não há vagas com localização nesta área',
  'map.empty.hint': 'Tente mover o mapa, ampliar a área ou limpar uma faixa.',
  'map.distance': 'a {km} km',
  'map.center': 'Ver no mapa: {title}',
  'map.company.count': '{n} vagas',
  'map.company.countOne': '1 vaga',
  'map.company.close': 'Fechar',
  'map.company.view': 'Ver vagas de {name}',
  'map.error.title': 'Não foi possível carregar o mapa de vagas',
  'map.notice.tiles':
    'O mapa carrega mosaicos de CARTO e OpenStreetMap só ao abri-lo: seu endereço IP vai para esse serviço. Sua localização, se você usar, é calculada só neste navegador e não é enviada nem guardada.',
  'map.notice.own':
    'O mapa carrega mosaicos deste mesmo site. Sua localização, se você usar, é calculada só neste navegador e não é enviada nem guardada.',

  /* Interfaz: el resto del CV, el perfil y el onboarding. */
  'selftest.time.measured': 'Cerca de {min} min (média de {n} pessoas)',
  'selftest.time.estimated': 'Cerca de {min} min, aproximado',
  'selftest.intro.lead':
    '{sections} seções curtas ({count} frases). {time}. Você escolhe quais fazer e em que ordem.',
  'selftest.entry.title': 'Teste de autoconhecimento profissional',
  'selftest.entry.lead':
    '{count} frases em {sections} seções à sua escolha. {time}. As respostas ficam neste navegador e não são enviadas para lugar nenhum.',
  'onboarding.welcome.title': 'Bem-vindo ao JobIt',
  'onboarding.welcome.lead':
    'Reunimos em um só lugar as vagas de emprego do Uruguai, de todas as áreas e de todos os portais, com e sem experiência.',
  'onboarding.welcome.privacyLead': 'O que você fizer aqui',
  'onboarding.welcome.privacyStrong': 'não é enviado para nenhuma nuvem',
  'onboarding.welcome.privacyRest':
    '. Buscar emprego não pede conta nem senha: tudo fica salvo neste navegador e as empresas não veem nada disso.',
  'onboarding.welcome.privacyService':
    ' A conta pede uma única coisa, publicar um serviço, e serve para poder editá-lo depois.',
  'onboarding.welcome.zdr': 'Modo privado total desde o começo',
  'onboarding.welcome.zdrHint':
    'Deixa tudo o que é opcional desligado e bloqueado: sem estatísticas, sem sincronização e sem dados do perfil na consulta. Muda quando quiser em Configurações → Privacidade.',
  'onboarding.welcome.cta': 'Entendi, vamos lá',
  'onboarding.reminder.label': 'Ether te conta os benefícios do seu perfil',
  'onboarding.reminder.title': 'Vamos montar seu perfil?',
  'onboarding.reminder.body':
    'Um minuto de perguntas e as vagas se ordenam para você: recomendações, «Só similares» e o teste de autoconhecimento. Tudo fica neste navegador e você pode mudar quando quiser.',
  'onboarding.reminder.start': 'Montar meu perfil',
  'onboarding.reminder.later': 'Agora não',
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
    '{count} frases em {sections} seções à sua escolha. {time}. Com as respostas ajustamos suas recomendações.',
  'onboarding.test.done':
    'Você já fez o teste de autoconhecimento. Os resultados já ordenam suas recomendações.',
  'onboarding.test.progress': 'Você fez {done} de {total} seções.',
  'onboarding.test.now': 'Fazer agora',
  'onboarding.test.later': 'Mais tarde',
  'onboarding.devices.title': 'Traga seus dados de outro dispositivo',
  'onboarding.devices.hint':
    'Opcional. Se você já usa o JobIt em outro aparelho, vincule os dois com um QR ou um código. Sem conta e sem e-mail.',
  'onboarding.devices.later':
    'Você pode pular: fica em Configurações → Dispositivos para quando quiser.',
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
  'onboarding.ether.label': 'Ether, a guia do passo a passo',
  'onboarding.ether.welcome.hello':
    'Oi, eu sou a Ether e te acompanho. O que digo foi escrito de antemão: não leio suas respostas.',
  'onboarding.ether.welcome.zdr':
    'Modo privado total ligado: eu respeito isso em todo o percurso. Você muda quando quiser em Configurações.',
  'onboarding.ether.setup.ask':
    'Escolha como começar: com seu currículo eu preencho o básico de uma vez, ou você responde uma pergunta por vez.',
  'onboarding.ether.lead.skipped': 'Sem problema com a anterior.',
  'onboarding.ether.cv.answered':
    'Seu currículo já respondeu {questions}. Vamos ver só o que ele não podia saber.',
  'onboarding.ether.cv.missed':
    'Do arquivo não saiu nada e tudo bem: seguimos com as perguntas, uma por vez.',
  'onboarding.ether.studies.ask':
    'Começo pelos estudos: cada vaga pede um nível e com isso mostro primeiro as que combinam com você.',
  'onboarding.ether.studies.level':
    'Anotado: nível {level}. Se você tem um curso específico, some abaixo e eu afino mais.',
  'onboarding.ether.studies.degrees':
    'Formação anotada. Mais adiante eu uso isso para sugerir áreas.',
  'onboarding.ether.skills.ask':
    'Cursos, certificações e anos de prática mostram quais vagas ficam ao seu alcance. Nada é obrigatório.',
  'onboarding.ether.skills.courses':
    'Cursos somados: {n}. Cada um abre vagas que o pedem.',
  'onboarding.ether.skills.experience':
    'Essa prática conta: eu levo em conta quando ordeno sua lista.',
  'onboarding.ether.skills.noExperience':
    'Sem experiência tudo bem: o JobIt foi pensado para o primeiro emprego e prioriza as vagas que não a pedem.',
  'onboarding.ether.perfil.ask':
    'Nome, região, cargo e idiomas servem para suas candidaturas e o filtro por título. Tudo opcional.',
  'onboarding.ether.perfil.role':
    'Você procura «{role}». Com isso eu filtro o quadro por título.',
  'onboarding.ether.areas.ask':
    'As áreas são o que mais muda sua lista. Marque as que você quer ver e descarte as que não.',
  'onboarding.ether.areas.one':
    'Você já tem uma área. Some mais se quiser mais variedade.',
  'onboarding.ether.areas.many':
    '{n} áreas marcadas: sua lista já toma forma. Depois você as ordena por preferência.',
  'onboarding.ether.order.ask':
    'Ordene da mais para a menos importante: o que está em cima aparece primeiro na sua lista.',
  'onboarding.ether.where.ask':
    'Diga onde você pode trabalhar e eu coloco primeiro o que fica perto.',
  'onboarding.ether.where.some':
    'Regiões anotadas: {n}. As vagas de lá vêm primeiro.',
  'onboarding.ether.pay.ask':
    'Um piso de salário poupa você de vagas que não servem. É opcional e fica no seu navegador.',
  'onboarding.ether.pay.set': 'Anotado. Eu uso como piso ao ordenar sua lista.',
  'onboarding.ether.shape.ask':
    'Modalidade, jornada e nível afinam o final. Se tiver dúvida, deixe vazio e veja de tudo.',
  'onboarding.ether.shape.some':
    'Isso afina a lista. Tudo pode ser mudado depois em Configurações.',
  'onboarding.ether.test.ask':
    'Passo opcional: {total} seções curtas, uma por vez, na ordem que quiser.',
  'onboarding.ether.test.partial':
    'Você já está em {done} de {total} seções. Retome quando quiser, de onde parou.',
  'onboarding.ether.test.done':
    'Teste completo. Seu resultado e as áreas que costumam combinar ficam em Configurações.',
  'onboarding.ether.devices.ask':
    'Se você já usa o JobIt em outro dispositivo, traga seus dados com um QR ou um código. Se não, siga em frente.',
  'onboarding.ether.summary.some':
    'Isto é o que montamos juntos ({n} coisas). Se algo não bate, volte: nada é aplicado até você terminar.',
  'onboarding.ether.summary.empty':
    'Você não preencheu nada e tudo bem: vê todas as vagas. Reabra este passo a passo em Configurações → Privacidade.',
  'onboarding.ether.done.answered':
    'Pronto, sua lista ficou montada com {n} ajustes seus. Aqui está.',
  'onboarding.ether.done.empty':
    'Pronto. Você vai ver todas as vagas e ajusta quando quiser.',
  'onboarding.map.label': 'Mapa do passo a passo',
  'onboarding.map.done': 'Já vistos',
  'onboarding.map.remainingOne': 'Falta 1 e você está pronto',
  'onboarding.map.remainingMany': 'Faltam {n} e você está pronto',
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
  'onboarding.perfil.links': 'Web e redes',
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
  'links.blocked': 'Esse site não pode ser adicionado como link por segurança.',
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
    'O modo privado total bloqueia a leitura de links. Desligue em Configurações → Privacidade.',
  'links.read.toggle': 'Que o JobIt leia',
  'links.read.now': 'Ler agora',
  'links.read.reading': 'Lendo…',
  'links.read.nothing': 'Não há nada novo para sugerir deste site.',
  'links.read.via.github': 'API pública do GitHub, do seu navegador',
  'links.read.via.site': 'Pela API do JobIt, sem guardar nada',
  'links.read.linkedin':
    'O LinkedIn não pode ser lido: não tem API aberta e o JobIt não faz scraping. Entre no seu perfil, “Mais” → “Salvar em PDF”, e envie esse arquivo em Importar CV. O PDF exportado do BuscoJobs também serve aí.',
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
  'mcp.tabUrl': 'Por URL',
  'mcp.byUrlHint':
    'Cole isto na configuração de servidores MCP do seu cliente (Claude, Cursor, …) e reinicie. Não precisa clonar nada.',
  'mcp.tabLocal': 'Na sua máquina',
  'mcp.localHint':
    'Para quem prefere o servidor local por stdio. Requer Bun e o repositório clonado; ajuste o caminho. Aponta para a API pública da JobIt.',
  'mcp.tools': 'O que pode fazer',
  'mcp.readOnly':
    'Somente leitura: o agente não escreve nada nem mexe no que está salvo neste navegador.',
  'mcp.github': 'Ver o servidor MCP no GitHub',

  /* CV: lectura y revisión en el onboarding y en Perfil. */
  'cv.title': 'Importar seu currículo',
  'cv.explainBefore': 'Eu leio o arquivo',
  'cv.explainHere': 'neste navegador',
  'cv.explainAfter':
    ' e procuro seus títulos, cursos e anos de experiência{extra}. Não é enviado para lugar nenhum. Seu perfil do LinkedIn (abra-o, “Mais” → “Salvar como PDF”) e o PDF exportado do BuscoJobs também servem.',
  'cv.extraLinks': ', idiomas e links',
  'cv.pick': 'Escolher arquivo (PDF ou texto)',
  'cv.addToProfile': 'Adicionar ao meu perfil',
  'cv.notLeft': 'O arquivo não sai do seu navegador',
  'cv.found': 'Encontrei {n} coisas',
  'cv.foundOne': 'Encontrei 1 coisa',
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
  'cv.ether.title': 'A Ether está processando seu currículo',
  'cv.ether.found': 'A Ether encontrou: {text}',
  'cv.beat.uploading': 'Lendo o arquivo…',
  'cv.beat.analyzing': 'Procurando estudos, cursos e experiência…',
  'cv.beat.answered': 'Já tenho o que encontrei',
  'cv.bubble.photo': 'Foto do currículo',
  'cv.bubble.education': 'Nível de escolaridade: {value}',
  'cv.bubble.degrees': 'Formações: {value}',
  'cv.bubble.courses': 'Cursos: {value}',
  'cv.bubble.experience': 'Experiência: {value}',
  'cv.bubble.languages': 'Idiomas: {value}',
  'cv.bubble.links': 'Links: {value}',
  'cv.bubble.places': 'Região: {value}',
  'cv.bubble.categories': 'Áreas: {value}',
  'cv.error.scanned':
    'Quase não foi possível ler texto. Se o PDF for uma foto digitalizada, exporte-o de novo como PDF de texto.',
  'cv.error.nothing':
    'O arquivo foi lido, mas não reconheci títulos nem cursos da lista. Você pode adicioná-los manualmente.',
  'cv.error.open':
    'Não foi possível abrir o arquivo. Tente um PDF de texto ou um .txt.',
  'cv.error.size':
    'O arquivo tem mais de 8 MB. Tente só o currículo, sem anexos.',
  'cv.group.photo': 'Foto',
  'cv.group.place': 'Localização',
  'cv.group.education': 'Nível de escolaridade',
  'cv.group.degrees': 'Formações',
  'cv.group.courses': 'Cursos e certificações',
  'cv.group.experience': 'Anos de experiência',
  'cv.group.languages': 'Idiomas',
  'cv.group.links': 'Web e redes',
  'cv.group.categories': 'Áreas sugeridas',
  'cv.photo.use': 'Usar a foto do currículo',
  'cv.photo.alt': 'Foto do currículo',
  'cv.photo.none':
    'Não encontrei uma foto neste PDF. Você pode carregá-la em Dados.',
  'cv.photo.existing':
    'O PDF tem uma foto, mas você já tem uma no seu perfil: a sua é mantida.',
  'cv.preview.title': 'Assim ficaria seu perfil',
  'cv.preview.hint': 'Soma-se ao que você já tem; desmarque o que não quiser.',
  'cv.preview.photoValue': 'A do currículo',
  'cv.preview.photoExisting': 'A que você já tem',
  'cv.degreesPlaceholder': 'Busque sua formação: ensino médio, UTU, graduação…',
  'cv.coursesPlaceholder':
    'Busque: inglês, Excel, habilitação, primeiros socorros…',
  'cv.noExperience': 'Sem experiência',
  /* Copiar para o BuscoJobs: o perfil na ordem dos formulários deles. */
  'buscojobs.intro':
    'Seu perfil na ordem dos formulários do BuscoJobs. Copie campo por campo o que ele pedir; nada sai deste navegador.',
  'buscojobs.nameHint': 'Fica salvo neste navegador e serve de assinatura.',
  'buscojobs.leadership': 'Liderança',
  'buscojobs.declaredYes': 'Sim',
  'buscojobs.copyAll': 'Copiar tudo',
  'buscojobs.copied': 'Copiado.',
  'buscojobs.copy': 'Copiar',
  'buscojobs.copyAria': 'Copiar {field}',
  'buscojobs.copyMessageAria': 'Copiar mensagem de apresentação',
  'buscojobs.local': 'Não sai deste navegador',
  'buscojobs.copyFailed':
    'Não consegui copiar: selecione o texto e copie à mão.',
  'buscojobs.empty': 'Sem dados: complete no perfil e aparece aqui.',
  'buscojobs.missingContact':
    'O BuscoJobs também pede email e telefone: o JobIt não os guarda, então você os preenche lá.',
  'buscojobs.messageTitle': 'Mensagem de apresentação',
  'buscojobs.messageHint':
    'Para o campo de apresentação ou uma candidatura espontânea.',
  'buscojobs.messageOffers':
    'Para uma vaga específica, “Montar mensagem” na vaga preenche com o cargo e a empresa e copia com um toque.',
  'buscojobs.field.name': 'Nome',
  'buscojobs.field.location': 'Localização',
  'buscojobs.field.education': 'Nível de escolaridade',
  'buscojobs.field.degrees': 'Títulos',
  'buscojobs.field.courses': 'Cursos e certificações',
  'buscojobs.field.experience': 'Anos de experiência',
  'buscojobs.field.skills': 'Habilidades',
  'buscojobs.field.languages': 'Idiomas',
  'buscojobs.field.links': 'Web e redes',
  'buscojobs.field.role': 'Cargo buscado',
  'buscojobs.field.references': 'Referências',
  'buscojobs.field.disability': 'Deficiência (opcional)',
  /* Salário líquido: do nominal de uma oferta ao que sobra por mês. */
  'net.title': 'Salário líquido',
  'net.lead':
    'Do salário que a oferta publica ao que sobra cada mês, com os descontos e o deslocamento já tirados.',
  'net.privacy':
    'A conta é feita no seu navegador e não sai de lá. Sua situação familiar e seu trajeto ficam lembrados neste navegador para a próxima; o salário que você digita não é guardado.',
  'net.areas': 'Seções do salário líquido',
  'net.area.calc': 'Calculadora',
  'net.area.compare': 'Comparador',
  'net.form.title': 'Seus dados',
  'net.nominal': 'Salário nominal',
  'net.nominalHint': 'O valor mensal antes dos descontos, em pesos.',
  'net.children': 'Filhos a cargo',
  'net.childrenHint':
    'Menores de 18 a cargo. Cada um desconta imposto de renda.',
  'net.spouse': 'Cônjuge ou companheiro',
  'net.spouseHint':
    'Com companheiro o desconto de saúde sobe, a não ser que você já tenha cobertura médica por conta própria.',
  'net.yes': 'Sim',
  'net.no': 'Não',
  'net.commute': 'Como você vai',
  'net.commuteHint':
    'A passagem e a gasolina não saem do salário, mas saem do bolso.',
  'net.mode.none': 'Sem deslocamento',
  'net.mode.bus': 'Ônibus (STM)',
  'net.mode.car': 'Carro',
  'net.trips': 'Viagens por dia',
  'net.tripsHint': 'Ida e volta são duas.',
  'net.days': 'Dias por mês',
  'net.daysHint': 'Os dias em que você vai trabalhar.',
  'net.km': 'Quilômetros por dia',
  'net.kmHint': 'Ida e volta juntos.',
  'net.consumption': 'Consumo (L/100 km)',
  'net.consumptionHint': 'O do carro. Se não souber, 8 é um número comum.',
  'net.result.title': 'O que sobra',
  'net.row.nominal': 'Nominal',
  'net.row.bps': 'Contribuições BPS',
  'net.row.frl': 'Fundo de requalificação',
  'net.row.fonasa': 'Saúde ({rate})',
  'net.row.irpf': 'Imposto de renda',
  'net.row.contributions': 'Descontos',
  'net.row.net': 'Líquido',
  'net.row.commute': 'Deslocamento',
  'net.row.left': 'Sobra por mês',
  'net.estimate':
    'É uma estimativa com os valores de {year}: não é uma folha de pagamento oficial nem substitui a que a empresa te dá.',
  'net.notCovered':
    'Supõe um mês completo com a situação que você escolheu. Não inclui décimo terceiro, férias, horas extras nem outras parcelas.',
  'net.sources': 'Com o que se calcula',
  'net.source.bpc': 'IMPO: decreto da BPC 2026',
  'net.source.bps': 'BPS: valores vigentes',
  'net.source.irpf': 'BPS: escala do IRPF 2026',
  'net.source.dgi': 'DGI: IRPF para trabalhadores dependentes',
  'net.source.bus': 'Prefeitura de Montevidéu: tarifas STM',
  'net.source.fuel': 'MIEM: preço da gasolina',
  'net.compare.lead':
    'Até {n} ofertas guardadas que publiquem salário em pesos, com a mesma situação e o mesmo deslocamento que você escolheu na calculadora.',
  'net.compare.empty':
    'Ainda não há nada para comparar. Guarde ofertas na lista e volte: elas aparecem lado a lado aqui.',
  'net.compare.loading': 'Trazendo suas ofertas guardadas…',
  'net.compare.missing': 'Nenhuma das suas guardadas publica salário em pesos.',
  'net.compare.caption': 'Salário líquido das ofertas guardadas',
  'net.compare.offer': 'Oferta',
  'net.compare.skipped': 'Ficaram fora da tabela {n} ofertas guardadas.',
  'net.openFromJob': 'Ver quanto sobra',
  'net.fromJob.left': 'Sobram ≈ {amount} por mês',

  'changelog.title': 'Novidades do JobIt',
  'changelog.lead': 'O que mudou em cada versão e onde testar.',
  'changelog.new': 'Novo',
  'changelog.internal': 'Interno',
  'deviceSync.hint':
    'Leve seus dados do computador para o celular com um QR ou um código. Sem conta e sem e-mail.',
  'deviceSync.blockedOff':
    'A sincronização está desligada em Privacidade: este navegador não envia nem baixa nada.',
  'deviceSync.blockedZdr':
    'O modo privado total mantém a sincronização desligada e bloqueada. Desligue-o em Privacidade para vincular dispositivos.',
  'deviceSync.blocked':
    'A privacidade deste navegador não permite sincronizar agora.',
  'deviceSync.linked.title': 'Este navegador está vinculado',
  'deviceSync.linked.body':
    'O que você salva, descarta e se candidata viaja criptografado entre seus dispositivos. A chave fica só neles: o servidor guarda um bloco que não consegue ler.',
  'deviceSync.linked.dormant':
    'Vinculado, em pausa: a privacidade não permite enviar nada agora. Volta sozinho quando você permitir de novo.',
  'deviceSync.show.title': 'Meus dados estão neste aparelho',
  'deviceSync.show.hint':
    'Mostre um código e um QR; no outro dispositivo, escaneie o QR ou digite o código.',
  'deviceSync.show.action': 'Mostrar código e QR',
  'deviceSync.show.another': 'Vincular outro dispositivo',
  'deviceSync.code.label': 'Código',
  'deviceSync.code.expires': 'Expira em {time}',
  'deviceSync.code.qrLabel': 'QR para vincular outro dispositivo',
  'deviceSync.code.warning':
    'Vale uma só vez e expira em 5 minutos. Mostre com o outro dispositivo na mão: quem vir pode usá-lo.',
  'deviceSync.code.cancel': 'Cancelar',
  'deviceSync.enter.title': 'Quero trazer os dados de outro dispositivo',
  'deviceSync.enter.hint':
    'Escaneie o QR com a câmera do celular ou digite o código de 8 caracteres.',
  'deviceSync.enter.label': 'Código de vinculação',
  'deviceSync.enter.action': 'Vincular',

  'deviceSync.enter.missing': 'Digite o código que mostra o outro dispositivo.',
  'deviceSync.unlink.action': 'Desvincular este navegador',
  'deviceSync.unlink.hint':
    'Apaga a chave deste navegador e a cópia criptografada do servidor. Seus dados aqui não são tocados.',
  'deviceSync.unlink.hintBlocked':
    'Com a sincronização desligada, só a chave deste navegador é apagada. A cópia criptografada do servidor não é tocada: sem a chave não dá para ler e expira sozinha após 90 dias sem uso.',
  'deviceSync.notice.joined':
    'Pronto: este navegador foi vinculado e está trazendo seus dados.',
  'deviceSync.notice.claimed':
    'Pronto: outro dispositivo foi vinculado e já compartilha seus dados.',
  'deviceSync.notice.expired': 'O código expirou. Gere outro para vincular.',
  'deviceSync.error.format':
    'O código tem 8 letras e números, por exemplo ABCD-EFGH.',
  'deviceSync.error.claim':
    'O código não existe, expirou ou já foi usado. Confira ou gere outro.',
  'deviceSync.error.network': 'Não foi possível conectar. Tente de novo.',
  'deviceSync.error.unreadable':
    'O que está no servidor não pôde ser descriptografado com a chave deste navegador. Nada foi aplicado.',

  'changelog.unseen': 'Tem novidades',
  'changelog.where': 'Onde testar',
  'changelog.try': 'Testar',
  'changelog.search': 'Buscar nas novidades',
  'changelog.type.label': 'Tipo',
  'changelog.type.all': 'Todos os tipos',
  'changelog.type.news': 'Novidades',
  'changelog.type.test': 'Teste',
  'changelog.type.applications': 'Candidaturas',
  'changelog.type.analyst': 'Analista',
  'changelog.date.label': 'Data',
  'changelog.date.all': 'Todas as datas',
  'changelog.date.month': 'Este mês',
  'changelog.date.last30': 'Últimos 30 dias',
  'changelog.sort.label': 'Ordem',
  'changelog.sort.newest': 'Mais novas primeiro',
  'changelog.sort.oldest': 'Mais antigas primeiro',
  'changelog.onlyNew': 'Só as novas',
  'changelog.count': '{n} novidades',
  'changelog.empty': 'Nenhuma novidade com esses filtros.',
  'changelog.clear': 'Limpar filtros',
  'changelog.agent.title': 'Leve para o seu agente',
  'changelog.agent.lead':
    'A mesma busca do JobIt dentro do Claude, Cursor ou VS Code: por MCP e sem conta.',

  'feedback.open': 'Feedback',
  'feedback.title': 'Conte o que aconteceu',
  'feedback.lead': 'Seu comentário chega a quem faz o JobIt.',
  'feedback.kind.label': 'Tipo',
  'feedback.kind.bug': 'Problema',
  'feedback.kind.idea': 'Ideia',
  'feedback.kind.other': 'Outro',
  'feedback.kind.report': 'Conteúdo',
  'feedback.element.attach': 'Marcar um elemento',
  'feedback.element.attached': 'Elemento marcado',
  'feedback.element.remove': 'Remover o elemento',
  'feedback.element.hint': 'Toque no elemento da página que quer apontar.',
  'feedback.element.cancel': 'Cancelar',
  'feedback.message.label': 'Comentário',
  'feedback.required': 'Escreva um comentário para enviar.',
  'feedback.messagePlaceholder':
    'Conte o que aconteceu ou o que gostaria de mudar…',
  'feedback.contact.label': 'Contato (opcional)',
  'feedback.contactPlaceholder':
    'Seu e-mail ou usuário, se quiser uma resposta',
  'feedback.send': 'Enviar',
  'feedback.sending': 'Enviando…',
  'feedback.cancel': 'Cancelar',
  'feedback.close': 'Fechar',
  'feedback.sent': 'Pronto, recebemos.',
  'feedback.sentLead':
    'Vamos olhar. Se nos deixou um contato e for preciso, respondemos.',
  'feedback.error': 'Não foi possível enviar. Tente de novo em um tempo.',
  'feedback.export': 'Exportar JSON',
  'feedback.note':
    'Enviamos seu comentário, a página em que você estava, suas ações recentes na página e uma captura de tela. Sem rastreamento.',
  'feedback.identify': 'Será enviado como @{handle}.',

  'tabs.label': 'Listas do mural',

  'tabs.all': 'Vagas',

  'tabs.services': 'Serviços',

  'tabs.saved': 'Salvas',

  'tabs.market': 'Mercado',

  'market.rubro.label': 'Setor',
  'market.rubro.hint':
    'Filtra tudo nesta aba, inclusive os downloads: gráficos, tabelas e o mapa.',
  'market.rubro.loading': 'Carregando o mercado deste setor…',
  'market.rubro.error':
    'Não foi possível carregar o mercado deste setor. Tente de novo daqui a pouco.',
  'market.filter.label': 'Filtrar o que aparece',
  'market.filter.zonas': 'Filtrar por departamento',
  'market.filter.roles': 'Filtrar por cargo ou área',
  'market.filter.clear': 'Limpar',
  'market.salary.median': 'Salário mediano',
  'chart.bars': 'Barras',
  'chart.donut': 'Rosca',
  'chart.table': 'Tabela',
  'chart.others': 'Outros {n}',
  'chart.total': 'Total',
  'chart.donutLabel': 'Distribuição por categoria',
  'chart.name': 'Nome',
  'chart.part': 'Parte',
  'chart.unit.offers': 'Vagas',
  'chart.empty': 'Não há dados para mostrar.',
  'market.heat.title': 'Onde está o trabalho',
  'market.heat.hint':
    'Quantas vagas são publicadas em cada departamento. Mapa esquemático, não oficial: serve para localizar, não para medir limites.',
  'market.heat.cell': '{name}: {offers}',
  'market.heat.detail': '{name}: {offers} · {share} do país · posição {rank}',
  'market.heat.attribution':
    '© colaboradores do OpenStreetMap · geoBoundaries (URY ADM1), ODbL 1.0',
  'market.heat.empty': 'Nenhum departamento tem vagas com este setor.',
  'market.heat.less': 'Menos',
  'market.heat.more': 'Mais',
  'market.heat.ranked': 'Ranking dos departamentos',
  'market.trend.help':
    'Use as setas para percorrer os dias. Passe o ponteiro ou toque para ver um dia.',

  /* Empreendedores (?view=business). */
  'business.title': 'Empreendedores',
  'business.lead':
    'Os números que um negócio no Uruguai acompanha: preços, salários, impostos e quanto se paga na sua área. Sem conta.',
  'business.nav': 'Seções de Empreendedores',
  'business.disclaimer':
    'Informação geral tirada de fontes oficiais. Não substitui o seu contador nem o que BPS ou DGI digam sobre o seu caso.',
  'business.group.indicators': 'Indicadores',
  'business.group.market': 'Seu mercado',
  'business.group.advisory': 'Assessoria',
  'business.country': 'Uruguai hoje',
  'business.country.lead':
    'Quantas empresas existem, como vai a economia e quanta gente trabalha.',
  'business.prices': 'Preços e dólar',
  'business.prices.lead':
    'Quanto os preços subiram e a quanto estão as moedas e a UI.',
  'business.wages': 'Salários e contribuições',
  'business.wages.lead':
    'O piso legal para contratar e as contribuições de aposentadoria.',
  'business.taxes': 'Impostos',
  'business.taxes.lead':
    'As alíquotas gerais de IVA e IRAE, e a cota fixa para empresas pequenas.',
  'business.mono': 'Monotributo',
  'business.mono.lead': 'Quanto se paga por mês e até quanto se pode faturar.',
  'business.meta.from': 'Vale a partir de {date}',
  'business.meta.period': 'Dado: {date}',
  'business.meta.verified': 'Verificado em {date}',
  'business.meta.stale': 'Pode haver um valor mais novo: confira na fonte.',
  'business.card.companies': 'Empresas',
  'business.card.companies.hint':
    'Empresas ativas segundo o relatório trimestral do INE.',
  'business.card.gdp': 'Produto Interno Bruto (PIB)',
  'business.card.gdp.hint': 'Quanto a economia cresceu.',
  'business.card.labour': 'Mercado de trabalho',
  'business.card.labour.hint': 'Total do país, estimativa mensal do INE.',
  'business.card.population': 'População',
  'business.card.population.hint': 'Pessoas contadas no último censo.',
  'business.card.inflation': 'Inflação (IPC)',
  'business.card.inflation.hint': 'Variação do Índice de Preços ao Consumidor.',
  'business.card.wage': 'Salário mínimo nacional',
  'business.card.wage.hint':
    'É o piso geral. A sua área pode ter um mais alto no Conselho de Salários.',
  'business.card.wageNext': 'Salário mínimo de 2027',
  'business.card.wageNext.hint':
    'Anunciado pelo governo em 16 de dezembro de 2026. Ainda não encontramos o decreto publicado.',
  'business.card.contributions': 'BPC e contribuição de aposentadoria',
  'business.card.contributions.hint':
    'Alíquotas de Indústria e Comércio, sobre o salário bruto.',
  'business.card.iva': 'IVA',
  'business.card.iva.hint':
    'A alíquota mínima vale só para os bens e serviços listados na lei.',
  'business.card.irae': 'IRAE',
  'business.card.irae.hint':
    'Imposto sobre a renda das empresas, sobre a renda líquida fiscal.',
  'business.card.literalE': 'IVA mínimo (literal E)',
  'business.card.literalE.hint':
    'Cota mensal fixa para empresas abaixo do teto de renda. A cota reduzida não vale para reinícios nem para todos os tipos de empresa.',
  'business.card.monotributoCaps': 'Tetos anuais',
  'business.card.monotributoCaps.hint':
    'Acima do teto, o monotributo deixa de valer.',
  'business.ind.population': 'Habitantes',
  'business.ind.gdpYear': 'Contra o mesmo trimestre do ano anterior',
  'business.ind.gdpQuarter': 'Contra o trimestre anterior, com ajuste sazonal',
  'business.ind.labourActivity': 'Taxa de atividade',
  'business.ind.labourEmployment': 'Taxa de emprego',
  'business.ind.labourUnemployment': 'Taxa de desemprego',
  'business.ind.labourInformal': 'Trabalham sem registro na seguridade social',
  'business.ind.companiesActive': 'Empresas ativas',
  'business.ind.companiesGrowth': 'Variação em um ano',
  'business.ind.companiesBorn': 'Abriram no trimestre',
  'business.ind.companiesClosed': 'Fecharam no trimestre',
  'business.ind.ipcMonth': 'No mês',
  'business.ind.ipcYear': 'Acumulado do ano',
  'business.ind.ipc12': 'Últimos 12 meses',
  'business.ind.wageMonth': 'Por mês',
  'business.ind.wageDay': 'Por dia',
  'business.ind.wageHour': 'Por hora',
  'business.ind.wageNextJanuary': 'Por mês, a partir de 1º de janeiro',
  'business.ind.wageNextJuly': 'Por mês, a partir de 1º de julho',
  'business.ind.bpc': 'BPC (base de cálculo de contribuições e IRPF)',
  'business.ind.pensionWorker': 'Aposentadoria, a cargo de quem trabalha',
  'business.ind.pensionEmployer': 'Aposentadoria, a cargo da empresa',
  'business.ind.ivaBasic': 'Alíquota básica',
  'business.ind.ivaMinimum': 'Alíquota mínima',
  'business.ind.irae': 'Alíquota',
  'business.ind.literalE': 'Cota mensal',
  'business.ind.literalEFirst': 'Primeiros 12 meses (25%)',
  'business.ind.literalESecond': 'Segundos 12 meses (50%)',
  'business.ind.literalEInvoice':
    'Se você fatura só com nota eletrônica: máximo sobre a receita do mês',
  'business.ind.literalECap': 'Teto de receita por ano',
  'business.ind.monotributoSolo': 'Receita, empresa individual',
  'business.ind.monotributoPartners': 'Receita, sociedade de fato',
  'business.ind.monotributoAssets': 'Ativos',
  'business.sectors.title': 'Dados por setor',
  'business.sectors.hint':
    'Comércio, construção, gastronomia, tecnologia e mais: quantas empresas existem, como mudou e que atividades cada um tem. Em espanhol.',
  'business.sectors.link': 'Escolher um setor',
  'business.rates.title': 'Câmbio',
  'business.rates.hint':
    'Pesos uruguaios por unidade, segundo o Banco Central. É a referência oficial, não o preço de uma casa de câmbio.',
  'business.rates.loading': 'Carregando as cotações…',
  'business.rates.error':
    'O Banco Central não respondeu. Tente de novo ou veja na página dele.',
  'business.rate.USD': 'Dólar',
  'business.rate.EUR': 'Euro',
  'business.rate.BRL': 'Real',
  'business.rate.ARS': 'Peso argentino',
  'business.rate.UI': 'Unidade Indexada (UI)',
  'business.irpf': 'IRPF',
  'business.irpf.lead': 'Quanto se retém por mês de quem está na sua folha.',
  'business.irpf.title': 'IRPF de quem trabalha com vínculo',
  'business.irpf.hint':
    'Escala mensal: cada alíquota vale só para a parte do salário dentro da faixa, e depois se descontam as deduções.',
  'business.irpf.band': 'Faixa mensal',
  'business.irpf.rate': 'Alíquota',
  'business.irpf.upTo': 'Até {to}',
  'business.irpf.between': '{from} a {to}',
  'business.irpf.above': 'Mais de {from}',
  'business.irpf.calc': 'Calcular um salário líquido',
  'business.pay.title': 'Quanto se paga por mês',
  'business.pay.hint':
    'Empresa individual sem empregados, regime geral, iniciada a partir de 2021. Nos dois primeiros anos se paga menos.',
  'business.pay.cover': 'Cobertura de saúde',
  'business.pay.first': 'Meses 1 a 12',
  'business.pay.second': 'Meses 13 a 24',
  'business.pay.third': 'A partir do mês 25',
  'business.cover.none': 'Sem Fonasa',
  'business.cover.alone': 'Fonasa, sem cônjuge nem filhos',
  'business.cover.aloneChildren': 'Fonasa, com filhos',
  'business.cover.couple': 'Fonasa, com cônjuge',
  'business.cover.coupleChildren': 'Fonasa, com cônjuge e filhos',
  'business.pending.title': 'Pendente de verificação',
  'business.pending.hint':
    'Ainda não confirmamos na fonte oficial, por isso não mostramos um número.',
  'business.pending.employerRest':
    'Fonasa, FRL e Fundo de Garantia a cargo da empresa',
  'business.pending.monotributoPartnerPayments':
    'Contribuições do monotributo para sociedades de fato',
  'business.market': 'Área e região',
  'business.market.lead':
    'Quanto se oferece e quanta gente se procura, segundo as vagas publicadas hoje.',
  'business.market.department': 'Departamento',
  'business.market.allCategories': 'Todas as áreas',
  'business.market.country': 'Todo o país',
  'business.market.empty': 'Não há vagas com essa combinação',
  'business.market.emptyHint': 'Tente outro departamento ou todas as áreas.',
  'business.market.fig.offers': 'Vagas publicadas',
  'business.market.fig.fresh': '{n} em 30 dias',
  'business.market.fig.band': 'Metade, de {min} a {max}',
  'business.market.fig.noSalary': 'Poucos salários publicados',
  'business.market.fig.publish': 'Informam o salário',
  'business.market.fig.entry': 'Não pedem experiência',
  'business.market.fig.of': '{n} de {total}',
  'business.market.chart': 'Com quem você compete por gente',
  'business.market.cut.pay': 'Salário por cargo',
  'business.market.cut.roles': 'Cargos',
  'business.market.cut.departments': 'Departamentos',
  'business.market.cut.categories': 'Áreas',
  'business.market.payHint':
    'Salário mediano publicado nas vagas de cada cargo, se houver ao menos cinco. Toque em um para vê-las.',
  'business.market.countHint':
    'Quantidade de vagas publicadas. Toque em uma linha para vê-las.',
  'business.market.payNote': '{median} · {n} vagas',
  'business.market.noPay':
    'Nenhum cargo tem cinco salários publicados com essa combinação.',
  'business.market.source':
    'Sai das vagas que o JobIt reúne, as mesmas de Mercado. Não é uma pesquisa salarial.',
  'business.advisory': 'Assessoria com IA',
  'business.advisory.lead':
    'Perguntas sobre o seu negócio, respondidas com estes mesmos números.',
  'business.advisory.soon': 'Em preparação',
  'business.advisory.soonHint':
    'Ainda não funciona e nada é cobrado. A ideia é que seja um serviço pago; o preço não está definido.',
  'business.advisory.what': 'O que faria',
  'business.advisory.whatHint':
    'Responder com os indicadores e o mercado desta seção, citando a fonte de cada número. Não substituiria um contador.',
  'business.advisory.data': 'O que guardaria',
  'business.advisory.dataHint':
    'A proposta: o plano e quantas consultas foram usadas por dia, nunca a pergunta nem a resposta. Hoje não pedimos nem guardamos nada.',

  'tabs.savedGroup': 'Salvas e acompanhamento',

  /* Perfil: foto e fontes próprias do quadro. */
  'profile.photo.title': 'Foto',
  'profile.photo.pick': 'Escolher uma foto',
  'profile.photo.preview': 'Prévia da foto',
  'profile.photo.zoom': 'Aproximar',
  'profile.photo.moveX': 'Mover para os lados',
  'profile.photo.moveY': 'Mover para cima e para baixo',
  'profile.photo.use': 'Usar esta foto',
  'profile.photo.change': 'Trocar foto',
  'profile.photo.upload': 'Enviar foto',
  'profile.photo.remove': 'Remover',
  'profile.photo.alt': 'Sua foto',
  'profile.photo.note':
    'Você recorta e ela encolhe aqui mesmo. A original não é guardada e nada é enviado.',
  'profile.photo.errorType': 'Use uma foto JPG, PNG ou WebP.',
  'profile.photo.errorSize': 'Essa foto pesa demais. Tente outra.',
  'profile.photo.errorOpen': 'Não consegui abrir essa foto. Tente outra.',
  'profile.photo.errorProcess':
    'Não consegui processar a foto neste navegador.',

  'profile.sources.title': 'Fontes próprias',
  'profile.sources.hintBefore':
    'Para quem pode publicar um feed próprio: uma URL que devolva JSON com um array de vagas, ou um objeto com',
  'profile.sources.hintAfter':
    '. É lido do seu navegador, então precisa ser servido por https e com CORS aberto. Não passa pela API do JobIt.',
  'profile.sources.use': 'Usar {label}',
  'profile.sources.remove': 'Remover {label}',
  'profile.sources.loading': 'Lendo…',
  'profile.sources.count': '{n} vagas',
  'profile.sources.error.url': 'O endereço precisa começar com https://',
  'profile.sources.error.http': 'Respondeu {status}',
  'profile.sources.error.shape':
    'Esperava um array de vagas ou um objeto com "jobs"',
  'profile.sources.error.empty': 'Nenhuma entrada tinha title e apply_url',
  'profile.sources.error.timeout': 'Demorou demais para responder',
  'profile.sources.error.network':
    'Não foi possível ler. Está publicado com CORS aberto?',
  'profile.sources.full': 'Você chegou ao máximo de {max} fontes próprias.',
  'profile.sources.urlLabel': 'URL do feed',
  'profile.sources.urlPlaceholder': 'https://meu-servidor/jobs.json',
  'profile.sources.nameLabel': 'Nome da fonte',
  'profile.sources.namePlaceholder': 'Nome (opcional)',
  'profile.sources.add': 'Adicionar',
  'profile.sources.formatToggle': 'Ver o formato esperado',
  'profile.sources.formatOnly': 'Só',
  'profile.sources.formatAnd': 'e',
  'profile.sources.formatRequired':
    'são obrigatórios. O resto segue os mesmos valores da API:',
  'profile.sources.formatCategory': 'como slug de área,',
  'profile.sources.formatLevel': 'entry/mid/senior,',
  'profile.sources.formatRemote': 'remote/hybrid,',
  'profile.sources.formatJobType': 'full_time/part_time/internship.',

  'apiSource.title': 'Fontes por API',
  'apiSource.hint':
    'Com a chave de uma fonte, as ofertas dela entram no seu quadro como as demais. A chave fica neste navegador: não viaja pela conta e não é guardada no servidor.',
  'apiSource.getKey': 'Obter chave',
  'apiSource.enable': 'Usar {name}',
  'apiSource.keyLabel': 'Chave de {name}',
  'apiSource.keyPlaceholder': 'Cole sua chave',
  'apiSource.loading': 'Lendo…',
  'apiSource.count': '{n} ofertas',
  'apiSource.private':
    'A chave fica neste navegador. As fontes que não podem ser consultadas diretamente passam pelo repasse do JobIt, que não a guarda nem registra a consulta.',
  'apiSource.countryNote':
    'Mostrando as fontes para {country}. As fontes exclusivas do Uruguai não aparecem quando o país ativo é outro.',
  'apiSource.treg.ownKey':
    'Você está usando sua própria chave: não gasta a cota compartilhada.',
  'apiSource.treg.quota':
    'Chave compartilhada: restam {remaining} de {limit} buscas hoje.',
  'apiSource.treg.premium':
    'Premium: {limit} buscas por dia com a chave compartilhada.',
  'apiSource.treg.premiumHint': 'Com Premium você tem mais buscas por dia.',
  'apiSource.treg.sharedSignedOut':
    'Entre na sua conta para usar a chave compartilhada do JobIt, ou adicione sua própria chave.',
  'apiSource.error.sinClave': 'Falta a chave',
  'apiSource.error.sinClaveCuenta':
    'Entre na sua conta ou adicione sua própria chave',
  'apiSource.error.claveInvalida': 'A chave não serve ou venceu',
  'apiSource.error.sinCupo': 'Sua chave não tem saldo',
  'apiSource.error.sinCupoDiario':
    'Sua cota de hoje acabou. Adicione sua chave ou mude para Premium.',
  'apiSource.error.sinRespuesta': 'Não respondeu',
  'apiSource.error.sinOfertas': 'Não devolveu ofertas',
  'apiSource.error.formatoRaro': 'A resposta não foi entendida',
  'tabs.tracking': 'Acompanhamento',

  'tabs.chips.all': 'Todas',

  'filters.open': 'Abrir filtros',
  'filters.openActive': 'Abrir filtros ({n} ativos)',
  'filters.more': 'Mais filtros',
  'filters.moreActive': 'Mais filtros ({n} ativos)',
  'filters.category': 'Área',

  'filters.categoryAll': 'Todas as áreas',

  'filters.department': 'Departamento',

  'filters.departmentAll': 'Todo o país',

  'filters.company': 'Empresa',

  'filters.companyAll': 'Todas as empresas',

  'filters.jobType': 'Jornada',

  'filters.jobTypeAll': 'Qualquer jornada',

  'filters.level': 'Nível',

  'filters.levelAll': 'Qualquer nível',

  'filters.mode': 'Modalidade',

  'filters.modeAll': 'Qualquer modalidade',

  'filters.days': 'Publicadas',

  'filters.daysAll': 'Qualquer data',

  'filters.days3': 'Últimos 3 dias',

  'filters.days7': 'Últimos 7 dias',

  'filters.days14': 'Últimos 14 dias',

  'filters.days30': 'Últimos 30 dias',

  'filters.state': 'Setor público',

  'filters.similar': 'Só similares',

  'filters.noExperience': 'Sem experiência',

  'filters.myCompanies': 'Da minha experiência',

  'filters.reviewDiscarded': 'Ver as que você descartou ({n})',

  'filters.backToOffers': 'Voltar às vagas',

  'filters.clear': 'Limpar filtros',

  'filters.removeToken': 'Remover {label}',
  'filters.sheetTitle': 'Filtros',
  'filters.sheetClose': 'Fechar filtros',
  'filters.showAll': 'Ver ofertas',
  'filters.showResults': 'Ver {label}',

  'search.label': 'Buscar vagas',

  'search.placeholder':
    'Busque por cargo, empresa, cidade ou palavra da descrição',

  'search.placeholderShort': 'Cargo ou empresa',
  'search.clear': 'Limpar busca',

  'search.shortcuts': 'Atalhos da busca',

  'search.helpLead':
    'Escreva-os na busca; o texto solto continua buscando como sempre. Você pode misturar vários, por exemplo',

  'search.close': 'Fechar',

  'search.short.mention': 'As vagas dessa empresa.',

  'search.short.title': 'Só o título do cargo.',

  'search.short.location': 'Cidade ou departamento.',

  'search.short.category': 'A área.',

  'search.short.level': 'Júnior, pleno ou sênior.',

  'search.short.mode': 'Presencial, remoto ou híbrido.',

  'search.short.jobType': 'Integral, meio período ou estágio.',

  'search.short.salary': 'A partir desse salário.',

  'search.short.noExperience': 'Que não peçam experiência.',

  'search.short.days': 'Publicadas nos últimos N dias.',

  /* Paleta Ctrl+K: comandos e busca semântica. */
  'command.open': 'Abrir busca e comandos',
  'command.trigger': 'Buscar',
  'command.kbd': 'Ctrl K',
  'command.kbd.esc': 'Esc',
  'command.title': 'Buscar vagas ou ir para…',
  'command.inputLabel': 'Buscar vagas ou comandos',
  'command.placeholder': 'Busque vagas por significado ou escreva um comando',
  'command.results': 'Resultados e comandos',
  'command.close': 'Fechar',
  'command.back': 'Voltar à busca',
  'command.premium': 'Premium',
  'command.group.views': 'Ir para',
  'command.group.actions': 'Ações',
  'command.group.settings': 'Configurações',
  'command.group.offers': 'Vagas',
  'command.empty': 'Não há comandos para isso.',
  'command.minChars':
    'Escreva pelo menos 2 letras para buscar vagas por significado.',
  'command.search.loading': 'Buscando vagas por significado…',
  'command.search.empty': 'Não encontramos vagas para isso.',
  'command.search.unavailable':
    'A busca semântica não está disponível no momento. Os comandos continuam funcionando.',
  'command.search.error': 'Não foi possível buscar. Tente de novo.',
  'command.search.viewAll': 'Ver todos os resultados',
  'command.search.count': '{n} vagas',
  'command.hint.navigate': 'Navegar',
  'command.hint.select': 'Escolher',
  'command.hint.close': 'Fechar',
  'command.view.offers': 'Vagas',
  'command.view.saved': 'Salvas',
  'command.view.tracking': 'Acompanhamento',
  'command.view.applications': 'Minhas candidaturas',
  'command.view.services': 'Serviços',
  'command.view.market': 'Mercado',
  'command.view.business': 'Empreendedores',
  'command.view.news': 'Novidades',
  'command.view.analyst': 'Analista de mercado',
  'command.view.test': 'Teste de autoconhecimento',
  'command.view.salary': 'Calculadora de salário',
  'command.view.help': 'Ajuda',
  'command.view.changelog': 'Novidades do JobIt',
  'command.action.ether': 'Pergunte ao Ether',
  'command.action.etherHint': 'Assistente com plano premium',
  'command.action.replayOnboarding': 'Ver o onboarding de novo',
  'command.action.replayOnboardingHint':
    'Refazer as perguntas sem apagar seus dados',
  'command.settings.profile': 'Perfil e dados básicos',
  'command.settings.cv': 'Seu currículo',
  'command.settings.search': 'Preferências de busca',
  'command.settings.sources': 'Fontes de vagas',
  'command.settings.self': 'Autoconhecimento',
  'command.settings.account': 'Conta e sincronização',
  'command.settings.devices': 'Dispositivos',
  'command.settings.privacy': 'Privacidade e exclusão',
  'command.settings.ai': 'Chaves de IA',
  'command.settings.appearance': 'Aparência',
  'command.settings.language': 'Idioma',
  'command.settings.accessibility': 'Acessibilidade',

  /* Ether na paleta: chat efêmero e aviso de provedor externo. */
  'ether.chat.title': 'Ether',
  'ether.chat.subtitle': 'Assistente do JobIt',
  'ether.chat.intro':
    'Pergunte o que quiser sobre busca de emprego, currículo, entrevistas ou como usar o JobIt.',
  'ether.chat.messages': 'Conversa com o Ether',
  'ether.chat.youLabel': 'Sua mensagem',
  'ether.chat.etherLabel': 'Resposta do Ether',
  'ether.chat.loadingStatus': 'Consultando o status do Ether…',
  'ether.chat.statusError': 'Não foi possível consultar o status do Ether.',
  'ether.chat.needSignIn':
    'Entre na sua conta para usar o Ether. O assistente está incluído no plano premium.',
  'ether.chat.needPremium':
    'O Ether é um assistente para contas com plano premium. Você pode continuar usando a busca semântica e os comandos da paleta.',
  'ether.chat.unavailable':
    'O Ether não está disponível no momento. Tente mais tarde.',
  'ether.chat.retry': 'Tentar de novo',
  'ether.chat.limitReached':
    'Você atingiu o limite diário do Ether ({limit} perguntas). Tente amanhã.',
  'ether.chat.limitInline':
    'Você atingiu o limite diário. Isso reinicia amanhã.',
  'ether.chat.remaining': 'Restam {remaining} de {limit} perguntas hoje',
  'ether.chat.consentTitle': 'Antes de perguntar',
  'ether.chat.consent':
    'A Anthropic processa sua mensagem para gerar a resposta. Ela não é guardada nem somada aos seus dados; não escreva dados sensíveis.',
  'ether.chat.accept': 'Entendo que a Anthropic processa minha mensagem.',
  'ether.chat.providerNote':
    'A Anthropic processa sua mensagem. A conversa não é guardada.',
  'ether.chat.placeholder':
    'Pergunte ao Ether sobre busca, currículo ou entrevistas…',
  'ether.chat.send': 'Enviar',
  'ether.chat.sending': 'O Ether está pensando…',
  'ether.chat.keyHint': 'Enter envia · Shift+Enter cria uma nova linha',
  'ether.chat.new': 'Nova conversa',
  'ether.chat.error.signedOut':
    'Sua sessão não está ativa. Entre de novo para usar o Ether.',
  'ether.chat.error.premium': 'O Ether requer um plano premium vigente.',
  'ether.chat.error.limit':
    'Você atingiu o limite diário do Ether. Tente amanhã.',
  'ether.chat.error.invalid': 'A mensagem deve ter entre 1 e 1000 caracteres.',
  'ether.chat.error.unavailable': 'O Ether não está disponível no momento.',
  'ether.chat.error.provider':
    'O provedor do Ether não respondeu. Tente de novo em um pouco.',
  'ether.chat.error.timeout':
    'O Ether demorou demais para responder. Tente de novo.',
  'ether.chat.error.generic':
    'Não foi possível obter a resposta. Tente de novo.',

  'board.count.showing': 'mostrando {n}',

  'board.count.discarded': '{n} descartadas',

  'board.count.match': 'ordenadas para você',

  'board.count.closing': 'as que encerram primeiro',

  'board.hint.state':
    'Chamadas públicas do Uruguay Concursa, ordenadas pela que encerra primeiro.',

  'board.hint.tracking':
    'As que você já mandou, com o estado de cada uma. Toque em uma para ver a vaga.',

  'board.hint.saved':
    'As que você marcou para pensar. Quando se candidata, passam sozinhas para Acompanhamento.',

  'board.compare.start': 'Comparar',
  'board.compare.pick': 'Escolher',
  'board.compare.region': 'Comparar salvas',
  'board.compare.hint':
    'Escolha de 2 a {n} vagas salvas para compará-las lado a lado.',
  'board.compare.limit':
    'Você chegou ao limite de {n} vagas para comparar. Remova uma para escolher outra.',
  'board.compare.cancel': 'Cancelar',
  'board.compare.action': 'Comparar ({n})',

  'board.discarded.one': 'Você está vendo a vaga que descartou.',

  'board.discarded.other': 'Você está vendo as {n} vagas que descartou.',

  'board.discarded.hint':
    'Toque no ícone de desfazer em qualquer uma para devolvê-la à lista.',

  'board.discarded.back': 'Voltar',

  'board.feed': 'Das suas fontes',

  'board.more': 'Ver mais vagas',

  'board.loadingMore': 'Carregando mais vagas…',

  'board.prep.title': 'Prepare sua entrevista de {label}',

  'board.prep.link': 'Ver o guia completo de {label}',

  'board.resources.title': 'Recursos para praticar em {label}',

  'board.resources.link': 'Ver a página de recursos de {label}',

  'states.loading': 'Carregando vagas',

  'states.empty.saved.title': 'Você ainda não salvou nenhuma vaga',

  'states.empty.saved.hint':
    'Use o marcador em cada vaga para montar sua lista.',

  'states.empty.state.title': 'Não há chamadas do Estado para estes filtros',

  'states.empty.state.hidden':
    'Pode ser por causa das áreas ou regiões que você ocultou nas Preferências.',

  'states.empty.state.hint':
    'O Uruguay Concursa publica em lotes: tente sem filtros ou volte em alguns dias.',

  'states.empty.similar.title': 'Nenhuma vaga corresponde às suas preferências',

  'states.empty.similar.hint':
    'Ajuste as preferências no cabeçalho ou desligue “Só similares”.',

  'states.empty.title': 'Não há vagas para estes filtros',

  'states.empty.hidden.one':
    'Atenção: você tem 1 área ou região oculta nas Preferências.',

  'states.empty.hidden.other':
    'Atenção: você tem {n} áreas ou regiões ocultas nas Preferências.',

  'states.empty.hint': 'Tente ampliar a busca ou remover filtros.',

  'states.error.title': 'Não foi possível carregar as vagas',

  'states.error.market': 'Não foi possível carregar as estatísticas do mercado',

  'states.error.retry': 'Tentar de novo',

  'states.error.unknown': 'Erro desconhecido',

  'list.backToTop': 'Voltar ao topo',

  'card.match': 'Para você',

  'card.save': 'Salvar vaga',

  'card.unsave': 'Remover das salvas',

  'card.dismiss': 'Ocultar vaga',

  'card.restore': 'Restaurar vaga',

  'card.describe': 'Ver descrição e dicas',

  'card.worked': 'Você já trabalhou aqui',

  'card.tracking': 'Em acompanhamento',

  'card.compose': 'Montar mensagem',

  'card.apply': 'Candidatar-me',

  'card.viewPost': 'Ver o anúncio',
  'card.featuredHint':
    'Esta vaga aparece primeiro porque está em destaque. Dentro de cada grupo, a ordem é a de sempre.',

  'card.emailFromSite': 'E-mail da empresa · {email} (encontrado no site)',

  'card.emailFromSiteDomain':
    'E-mail da empresa · {email} (encontrado no site · {detail})',

  'card.emailFromOffer': 'E-mail da empresa · {email} (encontrado no anúncio)',

  'card.emailLine': 'E-mail da empresa · {email}',

  'card.companyQuestionsOne': 'Esta empresa pede 1 pergunta',

  'card.companyQuestionsMany': 'Esta empresa pede {count} perguntas',

  'card.asked': 'Você acabou se candidatando?',

  'card.askedYes': 'Sim, acompanhar esta',

  'card.askedNo': 'Ainda não',

  'card.chip.filter': 'Ver vagas assim',

  'card.chip.prefer': 'Priorizar esta tag',

  'card.chip.unprefer': 'Remover das prioridades',

  'card.education.meets': 'Você atende ao nível de estudo pedido',

  'card.education.missing':
    'Pede mais nível de estudo do que você cadastrou no perfil',

  'card.noExperience': 'Sem experiência',

  'employer.offersOne': '1 vaga publicada',
  'employer.offersMany': '{count} vagas publicadas',
  'employer.loading': 'Carregando…',
  'employer.close': 'Fechar',
  'employer.salaryTitle': 'Salário publicado',
  'employer.median': 'mediana',
  'employer.salaryRange': '{min} a {max}',
  'employer.noticeOne': '1 anúncio',
  'employer.notices': '{count} anúncios',
  'employer.rolesTitle': 'Cargos mais pedidos',
  'employer.categoriesTitle': 'Áreas',
  'employer.note':
    'É o que o JobIt vê nas vagas; não há dados de funcionários nem da empresa fora do quadro.',
  'employer.publicPage': 'Página pública da empresa',
  'employer.searching': 'Buscando as vagas desta empresa…',
  'employer.worked': 'Já trabalhei aqui',
  'employer.workedAsk': 'Você trabalhou aqui?',
  'employer.onlyOffers': 'Ver só as vagas dela',

  'tracking.empty.title': 'Você ainda não acompanha nenhuma candidatura',

  'tracking.empty.hint':
    'Quando você clicar em “Candidatar-me” eu pergunto se mandou o currículo, e a vaga aparece aqui.',

  'tracking.empty.savedStrong': 'Salvas',

  'tracking.empty.savedRest': ' são as que você está pensando;',

  'tracking.empty.trackingStrong': 'Acompanhamento',

  'tracking.empty.trackingRest':
    ' são as que você já mandou, com o estado de cada uma. Uma vaga passa sozinha de uma lista para a outra quando você se candidata.',

  'tracking.appliedOn': 'candidatado em {date}',

  'tracking.gone':
    'O anúncio não está mais publicado. Fica aqui o que guardamos quando você se candidatou.',

  'tracking.open': 'Ver a vaga completa',

  'tracking.apply': 'Abrir o anúncio',

  'tracking.remove': 'Remover do acompanhamento',

  'tracking.notes': 'Notas e entrevistas',

  'tracking.practice': 'Praticar',

  'tracking.confirm':
    'Ao remover a candidatura se apagam suas {n} notas e entrevistas, sem cópia. Remover?',
  'applications.title': 'Minhas candidaturas',
  'applications.lead':
    'As que você enviou pelo JobIt com perguntas. O que você escreveu fica criptografado no servidor e se apaga sozinho.',
  'applications.empty':
    'Você ainda não se candidatou a nenhuma vaga com perguntas.',
  'applications.loading': 'Carregando…',
  'applications.error': 'Não foi possível carregar suas candidaturas.',
  'applications.login': 'Entre na sua conta para ver suas candidaturas.',
  'applications.sentOn': 'Enviada em {day}',
  'applications.open':
    'Fica guardada enquanto a vaga estiver aberta e por 30 dias depois do encerramento.',
  'applications.until': 'Apagada depois de {day}.',
  'applications.kept': 'Conversa guardada pelas duas partes.',
  'applications.withdraw': 'Retirar',
  'applications.withdrawSure': 'Confirmar: é apagada do servidor',
  'applications.notices': 'Avisos',
  'applications.discarded':
    'A empresa descartou sua candidatura a "{title}". Ela foi apagada do servidor.',
  'applications.dismiss': 'Entendi',
  'applications.link': 'Minhas candidaturas com perguntas',
  'applications.exportMd': 'Baixar Markdown',
  'applications.printPdf': 'Imprimir / salvar PDF',
  'applications.exportError': 'A exportação não pôde ser preparada.',
  'applications.conversation': 'Conversa',
  'applications.state': 'Estado',
  'applications.localTitle': 'Sua cópia neste dispositivo',
  'applications.localHint':
    'Uma cópia criptografada das suas respostas, só neste navegador. A frase que você escolheu ao salvar a abre; o JobIt não a guarda.',
  'applications.localPassphrase': 'Frase da sua cópia',
  'applications.localPassphraseRequired':
    'Escreva a frase para abrir sua cópia local.',
  'applications.localOpen': 'Abrir a cópia',
  'applications.localEmpty':
    'Você ainda não salvou nenhuma cópia neste dispositivo.',
  'applications.localWrong':
    'A frase não abre a cópia salva. Nada foi alterado.',
  'applications.localUnavailable':
    'Este navegador não tem criptografia disponível (WebCrypto).',
  'conversation.title': 'Conversa',
  'conversation.loading': 'Carregando a conversa…',
  'conversation.error': 'A conversa não pôde ser carregada.',
  'conversation.empty': 'Ainda não há mensagens nesta conversa.',
  'conversation.you': 'Você',
  'conversation.other': 'A outra parte',
  'conversation.placeholder': 'Escreva uma mensagem…',
  'conversation.send': 'Enviar',
  'conversation.propose': 'Propor guardar a conversa',
  'conversation.accept': 'Aceitar guardar a conversa',
  'conversation.decline': 'Recusar a proposta',
  'conversation.retract': 'Retirar minha proposta',
  'conversation.cut': 'Cortar e apagar a conversa',
  'conversation.cutSure': 'Confirmar: as mensagens são apagadas',
  'conversation.waiting':
    'Você propôs guardá-la e espera que a outra parte aceite.',
  'conversation.proposed': 'A outra parte propôs guardá-la.',
  'conversation.keptNote':
    'As duas partes aceitaram guardá-la: ela sobrevive ao expurgo de 30 dias.',
  'conversation.blocked':
    'Esta conversa está bloqueada e não recebe mensagens.',

  'followup.calendar.connectGoogle': 'Conectar o Google',
  'followup.calendar.connectOutlook': 'Conectar o Outlook',
  'followup.calendar.disconnect': 'Desconectar',
  'followup.calendar.connected': 'Conectado com {provider}',
  'followup.calendar.addDirect': 'Criar em {provider}',
  'followup.calendar.created': 'Criado no seu calendário.',
  'followup.calendar.expired': 'A conexão venceu: conecte de novo.',
  'followup.calendar.forbidden':
    'O calendário recusou a criação, sem permissão para esse evento.',
  'followup.calendar.network': 'Não foi possível falar com o calendário.',
  'followup.calendar.error': 'Não foi possível criar o evento.',
  'followup.interview.edit': 'Editar a entrevista',
  'followup.interview.delete': 'Apagar a entrevista',
  'followup.interview.editTitle': 'Editar entrevista',
  'followup.interview.newTitle': 'Nova entrevista',
  'followup.interview.add': 'Agendar entrevista',
  'followup.interview.dateLabel': 'Dia',
  'followup.interview.timeLabel': 'Hora',
  'followup.interview.placeLabel': 'Local',
  'followup.interview.placeHelp':
    'Endereço ou sala. Se for remoto, deixe vazio.',
  'followup.interview.linkLabel': 'Link da videochamada',
  'followup.interview.linkPlaceholder': 'https://',
  'followup.interview.linkHelp':
    'Meet, Zoom, Teams. Se for presencial, deixe vazio.',
  'followup.interview.contactLabel': 'Com quem',
  'followup.interview.contactHelp':
    'O nome e o cargo de quem entrevista, para ter à mão.',
  'followup.interview.pickDate': 'Escolha o dia.',
  'followup.interview.pickTime': 'Escolha a hora.',
  'followup.interview.invalidLink': 'O link precisa começar com https://.',
  'followup.interview.invalidValue': 'Não é um valor válido.',
  'followup.interview.field.date': 'o dia',
  'followup.interview.field.time': 'a hora',
  'followup.interview.field.link': 'o link',
  'followup.interview.and': 'e',
  'followup.interview.missing': 'Falta {fields}.',
  'followup.interview.invalid': 'Confira {fields}.',
  'followup.interview.goTo': 'Ir para {field}',
  'followup.interview.save': 'Salvar entrevista',
  'followup.interview.joinCall': 'Entrar na videochamada',
  'followup.interview.addCalendar': 'Adicionar ao calendário',
  'followup.interview.downloaded':
    'O arquivo foi baixado. Abra e ele entra no seu calendário.',
  'followup.interview.icsHelp':
    'Baixa um arquivo .ics, com um aviso no dia anterior.',
  'followup.interview.deleteQuestion':
    'Apagar esta entrevista? Não dá para desfazer.',
  'followup.interview.empty':
    'Sem entrevistas ainda. Quando ligarem, anote o dia e a hora aqui e leve para o seu calendário com um aviso no dia anterior.',

  'followup.notes.emptyError': 'Escreva algo antes de salvar.',
  'followup.notes.save': 'Salvar nota',
  'followup.notes.label': 'Nova nota',
  'followup.notes.help': 'O que perguntaram, com quem falou, próximos passos.',
  'followup.notes.empty':
    'Você ainda não anotou nada desta candidatura. O que escrever fica aqui, para revisar antes da próxima entrevista.',
  'followup.notes.saveEdit': 'Salvar alterações',
  'followup.notes.editLabel': 'Editar nota',
  'followup.notes.editAria': 'Editar a nota',
  'followup.notes.deleteAria': 'Apagar a nota',
  'followup.notes.edited': '· editada em {date}',
  'followup.notes.deleteQuestion': 'Apagar esta nota? Não dá para desfazer.',

  'followup.mail.tab': 'Respostas',
  'followup.mail.title': 'Colar uma resposta',
  'followup.mail.hint':
    'Cole o texto completo do e-mail. A análise é local, no seu navegador, sem IA generativa: revise o resumo antes de salvar.',
  'followup.mail.pasteLabel': 'Texto do e-mail',
  'followup.mail.analyze': 'Analisar',
  'followup.mail.kind.rejection': 'Parece uma rejeição',
  'followup.mail.kind.interview': 'Parece um convite para uma entrevista',
  'followup.mail.kind.other': 'Sem classificar',
  'followup.mail.summaryLabel': 'Resumo (você pode editar)',

  'followup.mail.summaryMissing': 'Escreva um resumo para salvar a resposta.',
  'followup.mail.suggested': 'Data sugerida: {when}',
  'followup.mail.save': 'Salvar resposta',
  'followup.mail.createInterview': 'Criar uma entrevista com esta data',
  'followup.mail.noteOnApplication': 'Anotar como nota da candidatura',
  'followup.mail.empty':
    'Você ainda não colou nenhuma resposta desta candidatura.',
  'followup.mail.delete': 'Apagar esta resposta',
  'followup.mail.deleteQuestion': 'Apagar esta resposta? Não dá para desfazer.',

  'confirm.yes': 'Sim, apagar',

  'confirm.cancel': 'Cancelar',

  'status.applied': 'Candidatado',

  'status.interview': 'Em processo',

  'status.closed': 'Encerrada',

  'share.open': 'Compartilhar…',

  'share.link': 'Copiar link',

  'share.whatsapp': 'Mandar no WhatsApp',

  'share.embed': 'Copiar código para incorporar',

  'share.linkCopied': 'Link copiado',

  'share.embedCopied': 'Código copiado',

  'share.failed': 'Não foi possível copiar',

  'dates.today': 'hoje',

  'dates.yesterday': 'ontem',

  'dates.daysAgo': 'há {n} dias',

  'dates.weekAgo': 'há 1 semana',

  'dates.weeksAgo': 'há {n} semanas',

  'dates.monthAgo': 'há 1 mês',

  'dates.monthsAgo': 'há {n} meses',

  'dates.closed': 'encerrada',

  'dates.closesToday': 'encerra hoje',

  'dates.closesTomorrow': 'encerra amanhã',

  'dates.closesInDays': 'encerra em {n} dias',

  'dates.closesOn': 'encerra {date}',

  'dates.opensOn': 'Abre em {date}',

  'salary.range': '{symbol} {min} a {max}',

  'dates.offers.one': '1 vaga',

  'dates.offers.other': '{n} vagas',

  'dates.years.one': '1 ano',

  'dates.years.other': '{n} anos',

  'reason.category': 'É de {category}, sua área',

  'reason.department': 'É em {department}, sua região',

  'reason.mode': 'É {mode}, como você prefere',

  'reason.levelWanted': 'É nível {level}, o que você busca',

  'reason.jobType': 'É a jornada que você prefere',

  'reason.noExperience': 'Não pede experiência anterior',

  'reason.experience': 'Pede {asks} e você tem {have}',

  'reason.experienceNone': 'Pede {asks} e você não tem nenhum',

  'reason.levelFit': 'É nível {level}, de acordo com seus anos',

  'reason.levelFar': 'É nível {level} e fica longe dos seus anos',

  'reason.education': 'Pede {asks} e você tem {yours}',

  'reason.educationShort': 'Pede {asks} e você cadastrou {yours}',

  'reason.skill.cv': 'Pede {skill}, que está no seu currículo',

  'reason.skill.manual': 'Pede {skill}, que você adicionou ao seu perfil',

  'reason.skillMissing': 'Pede {skill} e você não o tem cadastrado',

  'offer.close': 'Fechar',

  'offer.description': 'Descrição',

  'offer.requirements': 'Requisitos',

  'offer.noDescription':
    'Esta vaga ainda não tem a descrição baixada. Costuma aparecer na próxima atualização; enquanto isso você pode abrir o anúncio original.',

  'offer.prepare': 'Para se preparar',

  'offer.roleGuide': 'Ver o guia de entrevista para este cargo',

  'offer.applications': 'Suas candidaturas',

  'offer.appliedCompany.one': 'Você já se candidatou a 1 vaga na {company}',

  'offer.appliedCompany.other':
    'Você já se candidatou a {n} vagas na {company}',

  'offer.appliedCategory.one': '1 candidatura em {category}',

  'offer.appliedCategory.other': '{n} candidaturas em {category}',

  'offer.source': 'Fonte: {source}',

  'offer.vacancies': '{n} vagas',

  'offer.duplicates': '{n} publicação repetida',

  'offer.inTracking': 'Está na sua lista de acompanhamento.',

  'offer.askOnReturn': 'Pergunto se você se candidatou quando voltar.',

  'offer.perks': 'Pontos a favor',

  'offer.contact': 'Contato',

  'offer.matchHint': 'Pede e você tem no seu perfil',

  'offer.matchHintYou': 'Pede e você tem',

  'offer.practice.title': 'Você já acompanha. Vamos praticar?',

  'offer.practice.loading': 'Buscando exercícios e perguntas da sua área…',

  'offer.practice.empty':
    'Ainda não temos perguntas nem exercícios para esta área. Quando tivermos, vão aparecer aqui e na ficha da vaga.',

  'offer.practice.always':
    'Mostrar exercícios sempre ao se candidatar. Você também pode praticar quando quiser em',

  'offer.practice.tracking': 'Acompanhamento',

  'offer.tips.heading': 'Antes de se candidatar',

  'offer.tips.exercises': 'Para praticar',

  'offer.tips.openResource': 'Abrir o recurso',

  'offer.tips.faq': 'Perguntas frequentes da área',

  'offer.commute.title': 'Como chegar',

  'offer.commute.privacy':
    'Sua localização é usada só neste navegador para estimar distância, tempo e custo. Não é guardada nem enviada ao JobIt.',

  'offer.commute.fromHere': 'Calcular a partir da minha localização',

  'offer.commute.locating': 'Buscando sua localização…',

  'offer.commute.errorDenied':
    'O navegador não deu permissão para usar sua localização. Você ainda pode abrir as indicações nos links abaixo.',

  'offer.commute.errorUnavailable':
    'Não conseguimos obter sua localização agora. Tente de novo ou abra as indicações abaixo.',

  'offer.commute.noGeo':
    'Não temos o ponto exato desta vaga. Abra as indicações nos links abaixo.',

  'offer.commute.bus': 'Ônibus',

  'offer.commute.car': 'Carro',

  'offer.commute.taxi': 'Táxi',

  'offer.commute.bus.one': '~{minutes} min · 1 bilhete STM · {cost}',

  'offer.commute.bus.other': '~{minutes} min · {n} bilhetes STM · {cost}',

  'offer.commute.carMeta': '~{minutes} min · {cost} de combustível',

  'offer.commute.taxiMeta': '~{minutes} min · {cost} (tarifa diurna)',

  'offer.commute.transitLink': 'Linhas de ônibus e horário',

  'offer.commute.drivingLink': 'De carro',

  'offer.commute.uberLink': 'Pedir um Uber',

  'offer.commute.fares':
    'Referência: bilhete STM (1 hora) {bus} · táxi diurno {taxiFlag} de bandeirada + {taxiFicha} a cada 100 m · combustível {fuel}/L (8 L/100 km). Estimativa para Montevidéu; os tempos são aproximados.',

  'questions.title': 'Perguntas da empresa',
  'questions.lead':
    'Leia antes de se candidatar. Buscar vagas e abrir o anúncio original nunca pedem conta.',
  'questions.required': 'Obrigatória',
  'questions.yesNo': 'Sim ou não',
  'questions.choice': 'Escolher uma opção',
  'questions.text': 'Resposta curta',
  'questions.needYes': 'Pedem que a resposta seja "Sim".',
  'questions.needNo': 'Pedem que a resposta seja "Não".',
  'questions.needOne': 'Pedem uma destas: {list}.',
  'questions.account':
    'Você precisa de uma conta para se candidatar por aqui. Ir ao anúncio original não pede.',
  'apply.title': 'Candidatar-se',
  'apply.yes': 'Sim',
  'apply.no': 'Não',
  'apply.message': 'Mensagem para a empresa (opcional)',
  'apply.messageHint':
    'Até {max} caracteres. Fica guardada criptografada e é apagada 30 dias depois do encerramento da vaga, ou antes se a empresa descartar você.',
  'apply.send': 'Enviar candidatura',
  'apply.sending': 'Enviando…',
  'apply.unmet':
    'Com essa resposta a empresa pode descartar sua candidatura. Você ainda pode enviá-la.',
  'apply.missing': 'Responda as obrigatórias para poder enviar.',
  'apply.sent': 'Candidatura enviada.',
  'apply.mine': 'Ver minhas candidaturas',
  'apply.login':
    'Entre ou crie sua conta em Configurações para se candidatar com estas perguntas.',
  'apply.settings': 'Ir para Configurações',
  'apply.localTitle': 'Salvar uma cópia neste dispositivo',
  'apply.localHint':
    'Ela fica criptografada com uma frase que você escolhe, só neste navegador. O JobIt não guarda essa frase: se você esquecer, a cópia não pode ser aberta. Não é a senha da sua conta (o app não a mantém depois do login).',
  'apply.localPassphrase': 'Frase para a cópia',
  'apply.localPassphraseRequired':
    'Escreva uma frase para salvar a cópia local.',
  'apply.localSave': 'Salvar cópia criptografada',
  'apply.localSaved': 'Cópia salva neste dispositivo.',
  'apply.localSkip': 'Agora não',
  'apply.localWrong': 'A frase não abre a cópia já salva. Nada foi alterado.',
  'apply.localUnavailable':
    'Este navegador não tem criptografia disponível (WebCrypto).',

  'fit.headline.short': 'Falta algo do que pede',

  'fit.unknownProfile':
    'Cadastre seus estudos e sua experiência no Perfil e isto passa a dizer, em cada vaga, se você atende ao que pedem.',

  'fit.headline.okMatched':
    'Você cumpre o que dá para verificar, e pede coisas que você tem',

  'fit.headline.ok': 'Você cumpre o que dá para verificar',

  'fit.headline.unknownMatched': 'Pede coisas que você tem no seu perfil',

  'fit.headline.unknown': 'Não há dados para saber se você cumpre',

  'fit.asks.noEducation': 'Você não cadastrou seu nível de estudo',

  'fit.years.none': 'Você não cadastrou seus anos de experiência',

  'fit.years.zero': 'Você não tem experiência',

  'fit.years.some': 'Você tem {years}',

  'fit.asks.noExperience': 'Não pede experiência anterior',

  'fit.asks.experience': '{years} de experiência',

  'fit.gap':
    'Pede {asks} e você cadastrou {yours}. Você pode se candidatar igual: muitos anúncios colocam como desejável.',

  'tips.noExperience':
    'Não pedem experiência anterior: conte estudos, cursos e trabalhos informais, basta para entrar.',

  'tips.experience.one':
    'Pedem 1 ano de experiência. Se faltar pouco, candidate-se igual e conte o mais parecido que fez.',

  'tips.experience.other':
    'Pedem {n} anos de experiência. Se faltar pouco, candidate-se igual e conte o mais parecido que fez.',

  'tips.requirements':
    'Repita no currículo as mesmas palavras que usam nos requisitos: muitos filtros buscam texto exato.',

  'tips.fresh':
    'Foi publicada agora. Se candidatar hoje te coloca entre os primeiros currículos.',

  'tips.old':
    'A vaga é de {when}: pode estar preenchida, não desanime se não responderem.',

  'tips.remote':
    'É remoto: deixe clara sua disponibilidade de horário e que você tem equipamento e internet estável.',

  'tips.hybrid':
    'É híbrido: confirme que você pode ir ao escritório nos dias que pedirem.',

  'tips.schedule':
    'O horário é {schedule}. Veja se serve para você antes de mandar o currículo.',

  'tips.salary':
    'Publicam o salário: se perguntarem suas pretensões, não peça menos do que essa faixa.',

  'tips.noSalary':
    'Não publicam salário para esta {jobType}: leve uma pretensão pensada por precaução.',

  'tips.vacancies': 'São {n} vagas, então costumam responder mais rápido.',

  'tips.duplicates':
    'A mesma busca está publicada em outro portal: candidate-se uma vez só.',

  'tips.noCompany':
    'O anúncio não diz a empresa: descubra quem publica antes de dar dados pessoais.',

  'tips.generic.pdf':
    'Mande o currículo em PDF, com o nome da vaga e o seu no assunto.',

  'tips.generic.why':
    'Some duas ou três linhas contando por que te interessa: quase ninguém escreve.',

  'message.kind.formal': 'Formal',

  'message.kind.short': 'Curta',

  'message.kind.first': 'Primeiro emprego',

  'message.panel.edit': 'Editar',

  'message.panel.preview': 'Prévia',

  'message.panels': 'O que ver',

  'message.section.edit': 'Montar a mensagem',

  'message.section.preview': 'Prévia da mensagem',

  'message.copied': 'Mensagem copiada.',

  'message.copyFailed': 'Não consegui copiar: selecione o texto e copie à mão.',

  'message.savedHere': 'Salva neste dispositivo.',

  'message.variant': 'Variante',

  'message.name': 'Seu nome',

  'message.namePlaceholder': 'Como quer assinar',

  'message.nameMissing': 'Coloque seu nome: é com ele que você assina.',

  'message.attachments': 'O que você anexa',

  'message.attachmentsPlaceholder': 'meu currículo',

  'message.attachmentsHint':
    'Separe com vírgula: aparecem como anexos à direita.',

  'message.template': 'Modelo',

  'message.templateHint':
    'Preenche sozinho: você pode usar {nombre} {puesto} {empresa} {adjuntos} {idiomas} {links}.',

  'message.keep': 'Salvar como minha versão',

  'message.restore': 'Voltar ao original',

  'message.questions.title': 'Perguntas da empresa',

  'message.questions.hint':
    'Responda as obrigatórias: elas vão no final da mensagem.',

  'message.questions.required': 'obrigatória',

  'message.questions.missingOne': 'Falta 1 resposta obrigatória.',

  'message.questions.missingMany': 'Faltam {count} respostas obrigatórias.',

  'message.fromSite': 'Encontrado no site',

  'message.fromSiteDomain': 'Encontrado no site · {detail}',

  'message.fromOffer': 'Encontrado no anúncio',

  'message.fromCompany': 'E-mail da empresa',

  'message.preview': 'Prévia',

  'message.previewLead': 'É assim que quem recebe sua candidatura vê.',

  'message.to': 'Para',

  'message.subject': 'Assunto',

  'message.noEmail': 'O anúncio original: você cola ali',

  'message.empty': 'A mensagem está vazia: escreva à esquerda.',

  'message.attachmentsLabel': 'Anexos:',

  'message.send.mail': 'Enviar com meu e-mail',

  'message.send.copy': 'Copiar e abrir o anúncio',

  'message.send.missingName': 'Falta seu nome para poder mandar.',

  'message.send.copyButton': 'Copiar',

  'message.send.copySr': ' mensagem',

  'message.status.noEmail': 'Sem e-mail no anúncio: copia e abre o anúncio.',

  'message.status.long': 'É longo para o e-mail: copie e cole em um e-mail.',

  'message.status.to': 'Vai para {email}.',

  'message.hint.noEmail':
    'Este anúncio não traz e-mail: a mensagem é copiada e o anúncio abre, onde você cola.',

  'message.hint.long':
    'É longo demais para abrir no e-mail. Copie e cole em um e-mail para {email}.',

  'message.hint.attachments':
    'Os anexos você adiciona no seu e-mail: um link de e-mail não consegue levá-los.',

  'message.back': 'Voltar à ficha',

  'message.backShort': 'Voltar',

  'message.close': 'Fechar',

  'perk.efectivo': 'Contrato efetivo',

  'perk.capacitacion': 'Capacitação paga',

  'perk.crecimiento': 'Possibilidade de crescer',

  'perk.salud': 'Cobertura de saúde',

  'perk.comisiones': 'Comissões ou incentivos',

  'perk.flexible': 'Horário flexível',

  'perk.remoto': 'Trabalho remoto ou híbrido',

  'perk.viaticos': 'Ajuda de custo ou transporte',

  'perk.comida': 'Comida ou refeitório',

  'perk.beneficios': 'Benefícios adicionais',

  'perk.estudio': 'Apoio ao estudo',

  'perk.sin-experiencia': 'Não pede experiência',

  'perk.capacita-sin-experiencia': 'Ensinam o cargo',

  'perk.buen-clima': 'Bom ambiente de trabalho',

  'perk.estabilidad': 'Vaga estável',

  'perk.have': 'Você tem: {label}',

  'svc.featured.label': 'Destaque',

  'svc.featured.hint':
    'Este serviço aparece primeiro porque está em destaque. Dentro de cada grupo, a ordem é a de sempre.',

  'svc.sort.recent': 'Mais recentes',

  'svc.sort.rating': 'Melhor avaliados',

  'svc.sort.price': 'Mais baratos',

  'svc.status.draft': 'Rascunho',

  'svc.status.pending': 'Em revisão',

  'svc.status.published': 'Publicado',

  'svc.status.suspended': 'Suspenso',

  'svc.style.individual': 'Por conta própria',

  'svc.style.equipo': 'Com equipe',

  'svc.style.empresa': 'Empresa',

  'svc.response.mismo-dia': 'Responde no mesmo dia',

  'svc.response.48-horas': 'Responde em 48 horas',

  'svc.response.semana': 'Responde na semana',

  'svc.unit.hora': 'por hora',

  'svc.unit.jornada': 'por diária',

  'svc.unit.semana': 'por semana',

  'svc.unit.mes': 'por mês',

  'svc.unit.proyecto': 'por projeto',

  'svc.unit.unidad': 'por unidade',

  'svc.weekday.0': 'Domingo',

  'svc.weekday.1': 'Segunda',

  'svc.weekday.2': 'Terça',

  'svc.weekday.3': 'Quarta',

  'svc.weekday.4': 'Quinta',

  'svc.weekday.5': 'Sexta',

  'svc.weekday.6': 'Sábado',

  'svc.report.spam': 'É spam ou publicidade',

  'svc.report.enganoso': 'Engana sobre o que oferece',

  'svc.report.inapropiado': 'Tem conteúdo inapropriado',

  'svc.report.no-es-un-servicio': 'Não é um serviço',

  'svc.report.done': 'Obrigado: alguém vai olhar.',

  'svc.rating.1': 'Muito ruim',

  'svc.rating.2': 'Ruim',

  'svc.rating.3': 'Regular',

  'svc.rating.4': 'Bom',

  'svc.rating.5': 'Muito bom',

  'svc.price.from': 'a partir de {price}',

  'svc.price.agree': 'Preço a combinar',

  'svc.price.fixed': 'Preço fechado',

  'svc.price.reference': 'O preço é de referência: é acertado com a pessoa.',

  'svc.location.remote': 'A distância',

  'svc.hours.range': '{from} a {to}',

  'svc.count.one': '1 serviço',

  'svc.count.other': '{n} serviços',

  'svc.years.one': '1 ano de experiência',

  'svc.years.other': '{n} anos de experiência',

  'svc.rating.none': 'Ainda sem avaliações',

  'svc.rating.summary': '{average} de {max}, {count} {opinions}',

  'svc.rating.opinion.one': 'avaliação',

  'svc.rating.opinion.other': 'avaliações',

  'svc.rating.pick': 'Escolha uma nota',

  'svc.rating.stars.one': '{n} estrela: {label}',

  'svc.rating.stars.other': '{n} estrelas: {label}',

  'svc.rating.of': '{rating} de {max}',

  'svc.list.lead':
    'O que as pessoas oferecem fazer: ofícios, aulas, trabalho por conta própria. É revisado antes de publicar.',

  'svc.list.publish': 'Publicar um serviço',

  'svc.list.logout': 'Sair da conta',

  'svc.list.count.showing': 'mostrando {n}',

  'svc.list.loading': 'Carregando serviços',

  'svc.list.error': 'Não foi possível carregar os serviços',

  'svc.list.empty.title': 'Ainda não há serviços',

  'svc.list.empty.hint':
    'A seção está começando. Se você oferece algo, pode ser o primeiro.',

  'svc.list.emptyFiltered.title': 'Não há serviços para estes filtros',

  'svc.list.more': 'Ver mais serviços',

  'svc.list.saved.pending':
    'Ficou em revisão. Quando alguém aprovar, aparece na lista.',

  'svc.list.saved.published': 'Ficou publicado.',

  'svc.list.saved.draft':
    'Ficou salvo como rascunho: ninguém vê até você mandar para revisão.',

  'svc.account.publish':
    'Publicar precisa de uma conta: é o que deixa você voltar e editar o seu.',

  'svc.account.review':
    'Avaliar precisa de uma conta: é o que evita que a mesma pessoa vote dez vezes.',

  'svc.filters.search': 'Buscar serviços',

  'svc.filters.placeholder':
    'Busque por ofício, habilidade ou palavra da descrição',

  'svc.filters.clearSearch': 'Limpar busca',

  'svc.filters.price': 'Preço',

  'svc.filters.currency': 'Moeda do limite',

  'svc.filters.rating': 'Avaliação',

  'svc.filters.sort': 'Ordenar',

  'svc.filters.department': 'Departamento',

  'svc.filters.mode': 'Modalidade',

  'svc.filters.priceAny': 'Qualquer preço',

  'svc.filters.priceUpTo': 'Até {price}',

  'svc.filters.pesos': 'Em pesos',

  'svc.filters.dolares': 'Em dólares',

  'svc.filters.ratingAny': 'Qualquer avaliação',

  'svc.filters.rating3': '3 estrelas ou mais',

  'svc.filters.rating4': '4 estrelas ou mais',

  'svc.filters.rating45': '4 e meia ou mais',

  'svc.filters.rate':
    'Os preços em dólares são comparados a $ {rate} por dólar. É aproximado e só para ordenar: cada serviço cobra na moeda que publicou.',

  'svc.card.open': 'Ver o serviço',

  'svc.support.text':
    'Publicar no JobIt é grátis e não vende suas informações. Se quiser, você pode apoiar o projeto. Não dá nada em troca: nem selo, nem lugar na lista.',

  'svc.support.cta': 'Apoiar o JobIt',

  'svc.embed.gone': 'Este serviço não está mais disponível.',

  'svc.embed.search': 'Buscar no JobIt',

  'svc.modal.report': 'Denunciar',

  'svc.modal.close': 'Fechar',

  'svc.modal.what': 'O que faz',

  'svc.modal.skills': 'Habilidades',

  'svc.modal.prices': 'Preços',

  'svc.modal.extras': 'Extras',

  'svc.modal.hours': 'Horários',

  'svc.modal.features': 'Características',

  'svc.modal.rating': 'Avaliação',

  'svc.modal.owner': 'Quem oferece',

  'svc.modal.noContact':
    'O JobIt não guarda dados de contato de quem publica: o que houver para escrever está na ficha.',

  'svc.modal.publishedAt': 'Publicado em {date}',

  'svc.reviews.write': 'Avaliar este serviço',

  'svc.reviews.comment': 'Conte como foi (opcional)',

  'svc.reviews.commentLabel': 'Conte como foi',

  'svc.reviews.save': 'Salvar a correção',

  'svc.reviews.publish': 'Publicar avaliação',

  'svc.reviews.once': 'Só dá para corrigir uma vez.',

  'svc.reviews.deleted': 'Conta apagada',

  'svc.reviews.edited': 'corrigida',

  'svc.reviews.own': 'sua',

  'svc.reviews.replyBy': 'Resposta de {name}',

  'svc.reviews.edit': 'Corrigir',

  'svc.reviews.delete': 'Apagar',

  'svc.reviews.reply': 'Responder',
  'svc.reviews.replyRequired': 'Escreva uma resposta primeiro.',
  'svc.reviews.ratingRequired': 'Escolha uma avaliação de 1 a 5.',

  'svc.reviews.replyOnce': 'Responder uma vez',

  'svc.reviews.replyLabel': 'Sua resposta',

  'svc.reviews.replyPlaceholder': 'Sua versão, uma vez só.',

  'svc.reviews.reportAria': 'Denunciar esta avaliação',

  'svc.reviews.thanks': 'Obrigado: sua avaliação está lá.',

  'svc.reviews.fixed': 'Ficou corrigida.',

  'svc.reviews.deletedMine': 'Você apagou sua avaliação.',

  'svc.reviews.replied': 'Sua resposta está lá.',

  'svc.reviews.loadError': 'Não foi possível carregar',

  'svc.reviews.failed': 'Não deu, tente de novo',

  'svc.reviews.hidden':
    'A moderação tirou sua avaliação, então ela não aparece na ficha.',

  'svc.reviews.owner':
    'Um serviço próprio não se avalia. Você pode responder uma vez cada opinião.',

  'svc.mine.title': 'O que você publicou',

  'svc.mine.loading': 'Carregando o seu…',

  'svc.mine.new': 'Publicar outro',

  'svc.mine.full':
    'Você chegou ao limite de {n} serviços por conta. Apague algum para publicar outro.',

  'svc.mine.empty': 'Você ainda não publicou nada.',

  'svc.mine.featuredUntil': '{label} até {date}',

  'svc.mine.boost': 'Destacar',

  'svc.mine.boostAria': 'Destacar {title}',

  'svc.mine.edit': 'Editar {title}',

  'svc.mine.delete': 'Apagar {title}',

  'svc.mine.metrics': 'Métricas',

  'svc.mine.metricsEmpty':
    'Ainda sem visualizações nem contatos neste período.',

  'svc.mine.metricsViews': '{n} visualizações',

  'svc.mine.metricsContacts': '{n} contatos',

  'svc.form.newTitle': 'Publicar um serviço',

  'svc.form.editTitle': 'Editar o serviço',

  'svc.form.lead':
    'Alguém olha o que você manda para revisão antes de aparecer. Enquanto isso você pode guardar como rascunho e continuar depois.',

  'svc.form.title': 'O que você oferece',

  'svc.form.titlePlaceholder': 'Eletricista em domicílio',

  'svc.form.summary': 'Em uma linha',

  'svc.form.summaryPlaceholder': 'Quadros, tomadas e luzes no mesmo dia',

  'svc.form.description': 'Conte em detalhe',

  'svc.form.descriptionPlaceholder':
    'O que você faz, como trabalha e o que inclui.',

  'svc.form.category': 'Área',

  'svc.form.department': 'Departamento',

  'svc.form.departmentAll': 'Todo o país',

  'svc.form.city': 'Cidade ou bairro',

  'svc.form.mode': 'Modalidade',

  'svc.form.style': 'Como você trabalha',

  'svc.form.response': 'Quanto tempo para responder',

  'svc.form.responseNone': 'Sem dizer',

  'svc.form.responseSameDay': 'No mesmo dia',

  'svc.form.response48': 'Em 48 horas',

  'svc.form.responseWeek': 'Na semana',

  'svc.form.experience': 'Anos de experiência',

  'svc.form.skills': 'Habilidades, separadas por vírgula',

  'svc.form.skillsPlaceholder': 'Quadros, luminárias, automação',

  'svc.form.prices': 'Preços',

  'svc.form.priceLabel': 'O que inclui',

  'svc.form.priceBasePlaceholder': 'Hora de trabalho',

  'svc.form.priceExtraPlaceholder': 'Saída fora da área',

  'svc.form.amount': 'Valor',

  'svc.form.currency': 'Moeda',

  'svc.form.unit': 'Unidade',

  'svc.form.unitNone': 'Sem unidade',

  'svc.form.pesos': 'Pesos',

  'svc.form.dolares': 'Dólares',

  'svc.form.removePrice': 'Remover preço',

  'svc.form.addPrice': 'Adicionar preço',

  'svc.form.addExtra': 'Adicionar extra',

  'svc.form.fixed': 'O preço é fechado, não uma referência',

  'svc.form.hours': 'Horários',

  'svc.form.day': 'Dia',

  'svc.form.from': 'De',

  'svc.form.to': 'Até',

  'svc.form.removeHour': 'Remover horário',

  'svc.form.addDay': 'Adicionar dia',

  'svc.form.availability': 'Observação sobre a disponibilidade',

  'svc.form.availabilityPlaceholder':
    'Fora desse horário, urgências com acréscimo.',

  'svc.form.submit': 'Mandar para revisão',

  'svc.form.draft': 'Guardar rascunho',

  'svc.form.cancel': 'Cancelar',

  'ai.providerFallback': 'um provedor de IA',
  'ai.thirdPartyFallback': 'um terceiro',
  'ai.faq.title': 'Pergunte para {company}',
  'ai.faq.intro':
    'Um assistente responde com o que {company} publicou, sem inventar. Sua pergunta vai para {who} para gerar a resposta. Não fica guardada nem entra nos seus dados.',
  'ai.faq.accept': 'Entendo que {provider} processa minha pergunta.',
  'ai.faq.ownKey':
    'Você está usando sua própria chave da {provider}, guardada só neste navegador.',
  'ai.faq.placeholder': 'O que você quer saber da vaga?',
  'ai.faq.send': 'Perguntar',
  'ai.faq.sources': 'Vem de: {sources}',
  'ai.faq.credit':
    'Resposta automática de {who}. Pode errar: na dúvida, confirme com a empresa.',
  'ai.faq.failed': 'Não foi possível responder.',
  'ai.draft.description': 'Redigir descrição',
  'ai.draft.requirements': 'Sugerir requisitos',
  'ai.draft.intro':
    'Ao pedir um rascunho, a vaga e os dados que você preencheu vão para {who}. Você revisa antes de usar.',
  'ai.draft.inactive':
    'As ferramentas de IA fazem parte do plano de IA da empresa, que hoje não está vigente.',
  'ai.draft.needTitle': 'Escreva o cargo primeiro.',
  'ai.draft.empty': 'Não há anúncios parecidos com requisitos para sugerir.',
  'ai.draft.truncated':
    'O texto foi cortado por tamanho: revise antes de usar.',
  'ai.draft.sources': 'Vem de: {sources}',
  'ai.draft.use': 'Usar este texto',
  'ai.draft.discard': 'Descartar',
  'ai.error.notConfigured':
    'As ferramentas de IA ainda não estão configuradas.',
  'ai.error.noPlan': 'Sua empresa não tem um plano de IA vigente.',
  'ai.error.dailyLimit':
    'Sua empresa atingiu o limite diário desta ferramenta.',
  'ai.error.providerFailed':
    'O provedor de IA falhou ou demorou demais. Tente de novo em um instante.',
  'ai.error.keyNoEncryption':
    'Não dá para guardar a chave: falta a chave de criptografia do servidor.',
  'ai.error.keyInvalid': 'A chave não tem um formato válido.',
  'ai.video.title': 'Vídeo da vaga',
  'ai.video.intro':
    'Um roteiro curto do anúncio, lido em voz alta. Você gera, revisa, escuta a voz e só então publica.',
  'ai.video.noScript': 'Ainda não há roteiro. Gerar um não publica nada.',
  'ai.video.generateScript': 'Gerar roteiro',
  'ai.video.regenerateScript': 'Gerar o roteiro de novo',
  'ai.video.narration': 'O que a voz diz',
  'ai.video.editHint':
    'Se você mudar uma narração, o áudio é apagado e o vídeo é despublicado.',
  'ai.video.invalidated':
    'Você salvou mudanças no roteiro: o áudio anterior foi apagado e precisa ser gerado de novo.',
  'ai.video.saveScript': 'Salvar mudanças',
  'ai.video.generateAudio': 'Gerar a voz',
  'ai.video.regenerateAudio': 'Gerar a voz de novo',
  'ai.video.listen': 'Escute antes de publicar',
  'ai.video.needAudio': 'Gere o áudio e escute primeiro.',
  'ai.video.publish': 'Publicar vídeo',
  'ai.video.unpublish': 'Despublicar',
  'ai.video.published': 'Publicado',
  'ai.video.remove': 'Apagar vídeo',
  'ai.video.models': 'Roteiro: {text} · Voz: {voice}',
  'ai.video.voiceModel': 'Voz: {model}',
  'ai.video.publicNote':
    'Vídeo montado pela empresa a partir do que o anúncio diz.',
  'ai.key.title': 'Chaves próprias de IA',
  'ai.key.description':
    'Sua empresa pode usar a própria chave da Anthropic para texto e da ElevenLabs para voz, em vez da do JobIt. Fica guardada criptografada e nunca é mostrada de novo.',
  'ai.key.textLabel': 'Chave de texto (Anthropic)',
  'ai.key.voiceLabel': 'Chave de voz (ElevenLabs)',
  'ai.key.placeholder': 'Nova chave',
  'ai.key.save': 'Salvar chave',
  'ai.key.remove': 'Remover chave',
  'ai.key.stored': 'Há uma chave própria guardada.',
  'ai.key.notStored': 'Não há uma chave própria guardada.',
  'ai.key.usingOwn': 'Em uso: sua chave própria ({model})',
  'ai.key.usingPlatform': 'Em uso: a chave do JobIt ({model})',
  'ai.key.unavailable': 'Sem provedor configurado.',
  'ai.key.planInactive':
    'Para usar as ferramentas é preciso o plano de IA vigente, mesmo com chave própria.',
  'ai.key.saved': 'Chave salva.',
  'ai.key.removed': 'Chave removida.',
  'page.back': 'Voltar às vagas',

  'help.title': 'Ajuda',

  'help.lead':
    'O JobIt reúne as vagas de emprego do Uruguai em um só lugar e as ordena pelo que você busca. Nada disso precisa ser decorado: está aqui quando você precisar.',

  'help.search.title': 'Como buscar',

  'help.search.body':
    'Escreva o que busca na barra (cargo, empresa, cidade ou uma palavra da descrição) e some filtros com os botões. Os dois se combinam: o filtro limita e o texto busca.',

  'help.shortcuts.title': 'Atalhos da busca',

  'help.shortcuts.body':
    'Para quem os conhece, dá para escrevê-los direto, combinados entre si e com o texto. Por exemplo',

  'help.sections.title': 'As seções',

  'help.sections.offers': 'Vagas',

  'help.sections.offersWhat':
    'Tudo o que se publica, filtrável por área, região e mais. O filtro “Setor público” deixa só as chamadas públicas do Uruguay Concursa, por encerramento.',

  'help.sections.services': 'Serviços',

  'help.sections.servicesWhat':
    'Trabalhos por projeto, para quem oferece o que sabe fazer.',

  'help.sections.saved': 'Salvas',

  'help.sections.savedWhat':
    'O que você marcou para pensar. Não é se candidatar. A aba “Acompanhamento” traz o que você já mandou, com o estado de cada candidatura.',

  'help.sections.market': 'Mercado',

  'help.sections.marketWhat':
    'O mural inteiro em números: vagas, salários e regiões.',

  'help.sections.news': 'Novidades',

  'help.sections.newsWhat':
    'O sino lá em cima: o que é recente e combina com você, e os encerramentos que vêm.',

  'help.sections.profile': 'Perfil',

  'help.sections.profileWhat':
    'O botão de preferências lá em cima: seus estudos, seu currículo, como a lista se ordena, a conta e o apagamento.',

  'help.privacy.title': 'O que fica guardado e onde',

  'help.privacy.body':
    'Suas preferências, vagas salvas, candidaturas e perfil ficam neste navegador, não nos nossos servidores. Se você criar uma conta e ligar a sincronização, esses dados também viajam cifrados para você tê-los em outro navegador; desligar apaga.',

  'help.privacy.stats':
    'O resto que sai são estatísticas anônimas de uso, que não levam nada que identifique você.',

  'help.privacy.policy': 'Política de privacidade',

  'help.privacy.terms': 'Termos',

  'help.beta.title': 'O JobIt está em beta',
  'help.beta.body':
    'Tudo o que está nesta página funciona e segue sendo afinado com quem usa. Se algo quebrar ou faltar, conte para a gente: é o que melhora o app mais rápido.',

  'help.install.title': 'Instale como app',
  'help.install.body':
    'O JobIt se instala pelo navegador e fica com seu ícone, sem barra de endereço. No Android ou no computador, escolha "Instalar app" no menu do navegador; no iPhone ou iPad, Compartilhar → "Adicionar à Tela de Início".',
  'help.install.button': 'Instalar o JobIt',
  'help.install.ios':
    'No iPhone e no iPad se instala por Compartilhar → "Adicionar à Tela de Início".',

  'help.contact.title': 'Contato',

  'help.contact.body':
    'Se algo não funciona, se uma vaga venceu ou se quer publicar, escreva para',

  'help.contact.more':
    'Não precisa de conta nem formulário. Se for sobre uma vaga, mande o link: basta isso.',

  'account.loading': 'Carregando sua conta…',

  'account.onlyServer':
    'Esta conta é a única parte do painel que fica no servidor; todo o resto fica neste navegador. Guardamos o mínimo e você pode apagar tudo quando quiser.',

  'account.forPublish': 'Para publicar',

  'account.forPublishHint':
    'Publicar serviços vai pedir uma conta: um handle, seu nome visível e uma senha. O e-mail é opcional e só serve para recuperá-la.',

  'account.create': 'Criar conta',

  'account.enter': 'Entrar',

  'account.confirm': 'Confirmar',

  'account.recover': 'Recuperar',

  'account.save': 'Salvar',

  'account.enable': 'Ativar',

  'account.disable': 'Desativar',

  'account.deleteAll': 'Apagar tudo',

  'account.codesKept': 'Já guardei',

  'account.noAccess': 'Não consegue entrar?',

  'account.noAccessHint':
    'Se perdeu a senha, entra-se com um código de recuperação. Sem e-mail cadastrado não há outra forma de recuperar a conta.',

  'account.lostAccess': 'Perdi o acesso',

  'account.since': 'conta desde {date}',

  'account.totpOn': '2FA ativo',

  'account.totpOff': 'Sem 2FA',

  'account.serverData': 'Dados guardados no servidor',

  'account.row.handle': 'Handle',

  'account.row.name': 'Nome visível',

  'account.row.email': 'E-mail de recuperação',

  'account.row.totp': 'Segunda etapa (TOTP)',

  'account.row.codes': 'Códigos de recuperação',

  'account.row.created': 'Criada',

  'account.loaded': 'Cadastrado',

  'account.notLoaded': 'Sem cadastro',

  'account.enabled': 'Ativado',

  'account.disabled': 'Desligado',

  'account.codesLeft': '{n} sem usar',

  'account.privacyNote':
    'Nunca guardamos o IP nem o user agent. De cada sessão só ficam o navegador, o sistema e o país, e isso some quando a sessão se fecha. As datas levam o dia e nunca a hora. O e-mail e a chave da segunda etapa vão cifrados.',

  'account.security': 'Segurança e acesso',

  'account.changePassword': 'Trocar senha',

  'account.changeEmail': 'Trocar e-mail',

  'account.addEmail': 'Cadastrar e-mail',

  'account.totpDisable': 'Desativar segunda etapa',

  'account.totpEnable': 'Ativar segunda etapa',

  'account.logout': 'Sair da conta',

  'account.sync': 'Sincronização',

  'account.syncBefore':
    'Levar meus dados entre navegadores. Guarda na sua conta o que você marcou, suas candidaturas, suas preferências e seu perfil, para tê-los em qualquer navegador em que entrar. No servidor vai',

  'account.syncCipher': 'cifrado',

  'account.syncAfter': ', e desligar apaga.',

  'account.danger': 'Zona de perigo',

  'account.dangerBody':
    'Apagar a conta leva do servidor seu usuário, suas sessões, seus códigos e o que você publicou. Não dá para desfazer.',

  'account.delete': 'Apagar minha conta',

  'account.export': 'Baixar os dados da minha conta',

  'account.policy': 'Política de privacidade',

  'account.terms.accept': 'Li e aceito os',

  'account.terms.terms': 'Termos',

  'account.terms.and': 'e a',

  'account.terms.privacy': 'Política de Privacidade',

  'account.terms.missing':
    'Para criar a conta é preciso aceitar os Termos e a Política de Privacidade.',

  'account.view.register.title': 'Criar conta',

  'account.view.register.hint':
    'Guardamos o mínimo: um handle, seu nome visível e uma senha.',

  'account.view.login.title': 'Entrar',

  'account.view.login.hint': 'Com seu handle e sua senha.',

  'account.view.totp.title': 'Segunda etapa',

  'account.view.totp.hint':
    'Coloque o código de seis dígitos do seu app de autenticação.',

  'account.view.recover.title': 'Recuperar o acesso',

  'account.view.recover.hint':
    'Com seu handle e um dos códigos de recuperação que você guardou.',

  'account.view.codes.title': 'Seus códigos de recuperação',

  'account.view.codes.hint':
    'São mostrados uma única vez. Guarde em um lugar seguro.',

  'account.view.password.title': 'Trocar senha',

  'account.view.password.hint': 'Para trocar é preciso a atual.',

  'account.view.email.title': 'E-mail de recuperação',

  'account.view.email.hint':
    'Só serve para recuperar a conta. Vai cifrado no servidor.',

  'account.view.totpOn.title': 'Ativar a segunda etapa',

  'account.view.totpOn.hint':
    'Escaneie o código com seu app de autenticação e confirme com o código que ele mostrar.',

  'account.view.totpOff.title': 'Desativar a segunda etapa',

  'account.view.totpOff.hint':
    'Pede sua senha. Depois você vai poder entrar só com ela.',

  'account.view.export.title': 'Baixar os dados da minha conta',

  'account.view.export.hint':
    'Um arquivo JSON com o que o servidor guarda da sua conta.',

  'account.view.delete.title': 'Apagar minha conta',

  'account.view.delete.hint': 'É apagada de verdade e não dá para desfazer.',

  'account.field.handle': 'Handle',

  'account.field.handleRegister': 'Handle (seu usuário para entrar)',

  'account.field.visibleName': 'Nome visível (como vão te ver)',

  'account.field.handleHint':
    'O handle é seu usuário para entrar: único e com @. O nome visível é o que as pessoas veem.',

  'account.field.password': 'Senha',

  'account.field.repeat': 'Repita a senha',

  'account.field.recoveryCode': 'código de recuperação',

  'account.field.emailRegister': 'E-mail (opcional, para recuperar)',

  'account.field.passwordMismatch': 'As senhas não coincidem.',

  'account.forgot': 'Esqueci minha senha ou meu handle',

  'account.codesHint':
    'Cada um serve para entrar uma vez, se perder a senha. Não são mostrados de novo.',

  'account.field.currentPassword': 'senha atual',

  'account.field.newPassword': 'senha nova',

  'account.field.email': 'e-mail',

  'account.emailReplace': 'Cadastrar um novo substitui o anterior.',

  'account.emailOnlyCodes':
    'Sem e-mail, os códigos de recuperação continuam sendo a única saída.',

  'account.scan':
    'Escaneie este código com seu app de autenticação e depois coloque o código que ele mostrar.',

  'account.cantScan': 'Não consegue escanear? Cadastre esta chave à mão:',

  'account.otpauth': 'Ver o link otpauth',

  'account.generating': 'Gerando sua chave…',

  'account.field.yourPassword': 'sua senha',

  'account.exportBody':
    'Traz sua conta e seu e-mail, seus dispositivos, o que foi sincronizado, seus serviços e avaliações, suas candidaturas com as conversas e o feedback que você enviou. Não traz senhas nem códigos. O que está só neste navegador é baixado no seu perfil. Guarde em um lugar seguro: não vai cifrado.',

  'account.deleteBody':
    'São apagados sua conta, suas sessões, seus códigos de recuperação e tudo o que você publicou no servidor. O que você guardou neste navegador não é tocado.',

  'account.deleteConfirm': 'Entendo que não dá para desfazer',

  'account.busy': 'Um instante…',

  'account.download': 'Baixar',

  'account.copy': 'Copiar',

  'account.back': 'Voltar',

  'account.close': 'Fechar',

  'account.file.title': 'JobIt — códigos de recuperação',

  'account.file.account': 'Conta: @{handle}',

  'account.file.line1':
    'Cada código serve para entrar uma vez se você perder a senha.',

  'account.file.line2':
    'Não são mostrados de novo: guarde este arquivo em um lugar seguro.',

  'account.minChars': 'Mínimo de {n} caracteres.',

  'account.rule.length': 'Pelo menos {n} caracteres',

  'account.rule.classes':
    'Maiúsculas, minúsculas, números ou símbolos (dois tipos)',

  'account.rule.noCi': 'Sem número de cédula uruguaia',

  'account.rule.noDate': 'Sem datas (nada de aniversários)',

  'account.rule.noPersonal':
    'Sem o nome da empresa nem a parte local do e-mail',

  'account.rule.noCommon': 'Que não esteja entre as mais usadas',

  'account.strength.weak': 'fraca',

  'account.strength.fair': 'regular',

  'account.strength.good': 'boa',

  'account.strength.strong': 'forte',

  'account.panel.codesTitle': 'Guarde estes códigos',

  'account.panel.codesHint':
    'São a única forma de voltar a entrar se perder a senha. São mostrados uma única vez: daqui em diante só fica a impressão deles.',

  'account.panel.register': 'Crie sua conta',

  'account.panel.totp': 'Segunda etapa',

  'account.panel.recover': 'Recuperar a conta',

  'account.panel.login': 'Entre na sua conta',

  'account.panel.code': 'Código',

  'account.panel.codeHint': 'Os seis dígitos do seu app de autenticação.',

  'account.panel.user': 'Usuário',

  'account.panel.userHint':
    'De 3 a 24 letras, números ou hífens. É o que aparece junto ao seu serviço.',

  'account.panel.name': 'Nome para mostrar',

  'account.panel.recoveryCode': 'Código de recuperação',

  'account.panel.recoveryHint':
    'Um dos que são mostrados uma única vez, ao criar a conta.',

  'account.panel.email': 'E-mail',

  'account.panel.emailHint':
    'Opcional, e só para recuperar a conta. Sem e-mail, os códigos de recuperação são a única volta: se você os perder, a conta não é recuperada.',

  'account.panel.haveAccount': 'Já tenho conta',

  'account.panel.noAccount': 'Não tenho conta',

  'account.panel.backToLogin': 'Voltar a entrar',

  'account.panel.lostPassword': 'Perdi a senha',

  'account.qr.aria': 'Código QR para o app de autenticação',

  'account.qr.expand': 'Ampliar o código QR',

  'account.qr.collapse': 'Código QR ampliado',

  'account.devices.title': 'Dispositivos com a sessão aberta',

  'account.devices.hint':
    'Cada navegador onde você entrou na sua conta. Guardamos o navegador, o sistema e o país, nunca o IP nem o user agent, e tudo é apagado quando a sessão se fecha.',

  'account.devices.loading': 'Buscando seus dispositivos…',

  'account.devices.sort': 'Ordenar por',

  'account.devices.sort.lastSeen': 'Último uso',

  'account.devices.sort.created': 'Início da sessão',

  'account.devices.sort.name': 'Nome',

  'account.devices.sort.browser': 'Navegador',

  'account.devices.sort.country': 'País',

  'account.devices.current': 'Este dispositivo',

  'account.devices.unknown': 'Dispositivo não identificado',

  'account.devices.created': 'Entrou em {date}',

  'account.devices.lastSeen': 'Último uso: {date}',

  'account.devices.rename': 'Dar um nome',

  'account.devices.renameField': 'Nome do dispositivo',

  'account.devices.renameHint':
    'Opcional: algo como "meu celular" ou "PC do trabalho".',

  'account.devices.renameSave': 'Salvar nome',

  'account.devices.revoke': 'Encerrar sessão',

  'account.devices.revokeOthers': 'Encerrar as outras sessões',

  'account.devices.revokedOthers': 'Sessões encerradas: {n}',

  'account.devices.alone': 'Só este dispositivo tem a sessão aberta.',

  'account.emailState.verified': 'Confirmado',

  'account.emailState.pending': 'Falta confirmar',

  'account.confirmEmail': 'Confirmar e-mail',

  'account.view.emailCode.title': 'Confirme seu e-mail',

  'account.view.emailCode.hint':
    'Enviamos um código de seis dígitos para esse endereço. Ele vence em 15 minutos.',

  'account.field.emailCode': 'código de seis dígitos',

  'account.emailNotice':
    'Enquanto você não confirmar, o e-mail não é usado para nada.',

  'account.emailResend': 'Enviar o código de novo',

  'account.emailResent': 'Enviamos um código novo.',
  'panel.area.ai': 'IA',

  'panel.area.emails': 'E-mails',

  'panel.area.identity': 'Identidade',

  'panel.area.image': 'Imagem',

  'panel.area.members': 'Membros',

  'panel.area.privacy': 'Privacidade',

  'panel.area.security': 'Segurança',

  'panel.area.socials': 'Redes sociais',

  'panel.areas': 'Seções da empresa',

  'panel.cancel': 'Cancelar',

  'panel.company.approved': 'Aprovada',

  'panel.company.pending': 'Pendente de aprovação',

  'panel.company.pendingShort': 'Pendente',

  'panel.company.suspended': 'Suspensa',

  'panel.confirm': 'Confirme',

  'panel.continue': 'Continuar',

  'panel.delete': 'Excluir',

  'panel.desc.bold': '**negrito**',

  'panel.desc.empty': 'Você ainda não escreveu nada.',

  'panel.desc.forLists': 'para listas,',

  'panel.desc.format': 'Formato:',

  'panel.desc.heading': '## Título',

  'panel.desc.item': '- item',

  'panel.desc.keepWriting': 'Continuar escrevendo',

  'panel.desc.links': 'Os links são montados sozinhos.',

  'panel.desc.preview': 'Prévia',

  'panel.desc.previewOf': 'Prévia: {label}',

  'panel.done': 'Pronto',

  'panel.email.billing': 'Faturamento',

  'panel.email.billingHint': 'Onde as faturas chegam.',

  'panel.email.contact': 'Contato',

  'panel.email.contactHint':
    'O primeiro que as pessoas veem. Pode ser o mesmo do cadastro.',

  'panel.email.recovery': 'Recuperação',

  'panel.email.recoveryHint':
    'O alternativo para recuperar a conta se você perder o acesso.',

  'panel.email.support': 'Suporte',

  'panel.email.supportHint': 'O que recebe quem precisa de ajuda.',

  'panel.emails.hint':
    'Cada um cumpre uma função diferente. São confirmados por e-mail: enquanto não verificado, o painel marca.',

  'panel.emails.placeholder': 'email@empresa.com',

  'panel.emails.remove': 'Remover {kind}',

  'panel.emails.resend': 'Reenviar',

  'panel.emails.sent': 'Pronto. Olhe essa caixa de entrada.',

  'panel.emails.title': 'E-mails',

  'panel.emails.unverified': 'Não verificado',

  'panel.emails.verified': 'Verificado',

  'panel.failed': 'algo falhou',

  'panel.form.applyUrl': 'https://… link para se candidatar',

  'panel.form.city': 'Cidade ou bairro',

  'panel.form.closes': 'Encerra',

  'panel.form.create': 'Criar rascunho',

  'panel.form.department': 'Departamento',

  'panel.form.description': 'Descrição da vaga',

  'panel.form.new': 'Nova publicação',

  'panel.form.noExperience': 'Não pede experiência',

  'panel.form.requirements': 'Requisitos',

  'panel.form.requirementsHint': 'Requisitos (opcional)',

  'panel.form.salaryMax': 'Salário até',

  'panel.form.salaryMin': 'Salário a partir de',

  'panel.form.save': 'Salvar alterações',

  'panel.form.title': 'Cargo',

  'panel.form.titleMissing': 'Falta o cargo da vaga.',

  'panel.identity.description':
    'O nome, o telefone com seu país e o site. O site é verificado por DNS para que seja mesmo seu.',

  'panel.identity.brandColorCurrent': 'Cor atual {color}',

  'panel.identity.brandColor': 'Cor da marca',

  'panel.identity.brandColorHex': 'Hexadecimal da cor da marca',

  'panel.identity.brandColorHue': 'Tom',

  'panel.identity.brandColorHueValue': 'Tom {hue}°',

  'panel.identity.brandColorError':
    'A cor vai como #rrggbb, por exemplo #2196f3, ou vazia.',

  'panel.identity.brandColorHelp':
    'O fundo do seu cartão no diretório quando você não tem banner. Sem cor, vai o fundo neutro.',

  'panel.identity.brandColorPreview': 'Prévia do seu cartão',

  'panel.identity.brandColorSaturationValueLabel': 'Saturação e brilho',

  'panel.identity.brandColorSaturationValue':
    'Saturação {saturation}%, brilho {value}%',

  'panel.identity.brandColorSuggested': 'As cores da sua marca',

  'panel.identity.brandColorSwatch': 'Usar a cor {color}',

  'panel.identity.brandColorNoneLabel': 'Sem cor da marca',

  'panel.identity.brandColorOpen': 'Escolher uma cor de marca',

  'panel.identity.brandColorNone': 'Sem cor',

  'panel.identity.highlights': 'Projetos ou produtos em destaque',

  'panel.identity.highlightsError':
    'Vão até 3 destaques, de 1 a 24 caracteres cada um.',

  'panel.identity.highlightsRemove': 'Remover {item}',

  'panel.identity.highlightsPlaceholder':
    'Escreva um destaque e corte com Enter ou uma vírgula',

  'panel.identity.highlightsHelp':
    'Se deixar vazio, seu cartão no diretório mostra suas vagas abertas no lugar.',

  'panel.identity.name': 'Nome',

  'panel.identity.nameError': 'Coloque o nome da empresa.',

  'panel.identity.phoneError': 'O número só leva dígitos e separadores.',

  'panel.identity.size': 'Tamanho',

  'panel.identity.size1': '1 pessoa',

  'panel.identity.size1000': 'Mais de 1000 pessoas',

  'panel.identity.size2': '2 a 10 pessoas',

  'panel.identity.size11': '11 a 50 pessoas',

  'panel.identity.size51': '51 a 200 pessoas',

  'panel.identity.size201': '201 a 1000 pessoas',

  'panel.identity.sizeNone': 'Não especificar',

  'panel.identity.tagline': 'Subtítulo',

  'panel.identity.taglineError': 'O subtítulo vai até 60 caracteres.',

  'panel.identity.taglineHelp':
    'Uma linha curta sobre a empresa, para seu cartão no diretório. Se ficar vazia, mostra o setor e o departamento.',

  'panel.identity.websiteError':
    'Tem que ser um endereço completo, com https://.',

  'panel.image.banner': 'Banner',

  'panel.image.change': 'Trocar',

  'panel.image.description':
    'O logo e o banner da empresa. São salvos sozinhos ao enviar. PNG, JPG, WEBP ou GIF, até 8 MB o logo e 15 MB o banner. São reduzidos sozinhos e publicados sem dados de localização.',

  'panel.image.logo': 'Logo',

  'panel.image.logoAt': 'Logo a {size} pixels',

  'panel.image.removeBanner': 'Remover o banner',

  'panel.image.removeLogo': 'Remover o logo',

  'panel.image.sizes': 'É assim que fica em cada tamanho:',

  'panel.image.upload': 'Enviar',

  'panel.jobType.fullTime': 'Tempo integral',

  'panel.jobType.internship': 'Estágio',

  'panel.jobType.partTime': 'Meio período',

  'panel.leave': 'Sair',

  'panel.vis.visible': 'Visível',
  'panel.vis.visibleHint':
    'Sua página e suas vagas aparecem no diretório e no quadro.',
  'panel.vis.domain': 'Oculta: falta verificar o domínio',
  'panel.vis.domainHint':
    'Publique o registro TXT do seu site (Empresa › Identidade) e verifique para ficar público.',
  'panel.vis.totp': 'Oculta: falta o 2FA',
  'panel.vis.totpHint':
    'Ative o segundo passo em Empresa › Segurança para ficar público.',
  'panel.vis.pending': 'Pendente de aprovação',
  'panel.vis.pendingHint':
    'Revisamos cada conta à mão. Até lá suas vagas ficam como rascunho.',
  'panel.vis.suspended': 'Suspensa',
  'panel.vis.suspendedHint':
    'A conta está suspensa e não aparece em público. Escreva-nos para revisar.',

  'panel.level.entry': 'Júnior',

  'panel.level.mid': 'Pleno',

  'panel.level.none': 'Sem nível definido',

  'panel.level.senior': 'Sênior',

  'panel.loading': 'Carregando…',

  'panel.codes.copied': 'Códigos copiados.',

  'panel.codes.copy': 'Copiar',

  'panel.codes.download': 'Baixar (.txt)',

  'panel.codes.fileName': 'codigos-de-respaldo.txt',

  'panel.codes.print': 'Imprimir',

  'panel.login.back': 'Voltar',

  'panel.login.badEmail': 'O e-mail não parece válido.',

  'panel.login.code': 'Código',

  'panel.login.codes':
    'Guarde estes códigos de recuperação: servem para entrar uma vez se você perder o telefone. Não aparecem de novo.',

  'panel.login.codesSaved': 'Já guardei, entrar',

  'panel.login.dupEmail': 'Esse e-mail já tem uma empresa registrada.',

  'panel.login.dupWebsite': 'Esse site já tem uma empresa registrada.',

  'panel.login.dupRecover': 'É sua? Recupere o acesso',

  'panel.login.enterPanel': 'Entrar no painel',

  'panel.login.noTotpBody':
    'Este servidor ainda não tem a verificação em duas etapas ativada, então sua empresa não é visível e não pode publicar vagas. Assim que estiver disponível, o painel oferece ativá-la.',

  'panel.login.noTotpTitle': 'Sua empresa foi criada, sem publicar',

  'panel.login.offline': 'Sem conexão: envia quando voltar.',

  'panel.login.strength': 'Força da senha: {level}',

  'panel.login.verifyDomainHint':
    'Antes que sua empresa fique visível, verifique o domínio do seu site com o registro TXT mostrado no painel, em Identidade.',

  'panel.login.companyName': 'Nome da empresa',

  'panel.login.create': 'Criar a conta',

  'panel.login.fieldMissing': 'Falta preencher este campo.',

  'panel.login.forgot': 'Esqueci a senha ou perdi o segundo passo',

  'panel.login.generating': 'Gerando sua chave…',

  'panel.login.goBack': 'Voltar',

  'panel.login.hasAccount': 'Já tenho conta',

  'panel.login.hint.codes': 'Seus códigos de recuperação.',

  'panel.login.hint.login':
    'Entre para administrar suas publicações e ver como rendem.',

  'panel.login.hint.recover':
    'Com um código de recuperação, ou enviamos um link para o e-mail de recuperação.',

  'panel.login.hint.register':
    'Crie a conta da sua empresa. O cadastro fica pendente até aprovarmos.',

  'panel.login.hint.sent': 'Olhe seu e-mail.',

  'panel.login.hint.setup':
    'Ative o segundo passo. É obrigatório para contas de empresa.',

  'panel.login.hint.totp':
    'Sua conta tem segundo passo: além da senha você precisa deste código.',

  'panel.login.identifier': 'E-mail ou nome na URL',

  'panel.login.intro':
    'No painel da sua empresa você publica vagas, vê as candidaturas que recebe e acompanha como elas rendem, com suas métricas.',

  'panel.login.linkSent':
    'Se essa empresa tiver um e-mail de recuperação verificado, vai chegar um link para escolher uma senha nova. Expira em 30 minutos.',

  'panel.login.minimum': 'Mínimo de {n} caracteres.',

  'panel.login.missingSummary': 'Falta:',

  'panel.login.next': 'Seguinte',

  'panel.login.noAccount': 'Ainda não tem conta? Cadastre-se',

  'panel.login.phone': 'Telefone (opcional)',

  'panel.login.recoverByCode': 'Com um código de recuperação',

  'panel.login.recoverByEmail': 'Sem código, por e-mail',

  'panel.login.recoverEmailHint':
    'Enviamos um link para esse e-mail para você escolher uma nova senha. A conta precisa de um e-mail de recuperação verificado.',

  'panel.login.recoverLead':
    'Com um código de recuperação você entra direto; sem código, enviamos um link para o e-mail de recuperação.',

  'panel.login.recoverOr': 'ou',

  'panel.login.recoverTitle': 'Recuperar acesso',

  'panel.login.resetMissingSummary': 'Falta preencher:',

  'panel.login.recovery': 'E-mail de recuperação (opcional)',

  'panel.login.recoveryCode': 'Código de recuperação',

  'panel.login.recoveryHint':
    'Alternativo ao de contato. Enviamos um link para confirmar.',

  'panel.login.sendLink': 'Me envie um link para o e-mail de recuperação',

  'panel.login.stepOf': 'Passo {n} de {total}: {section}',

  'panel.login.steps': 'Etapas do cadastro',

  'panel.login.submit.close': 'Fechar',

  'panel.login.submit.codes': 'Entrar',

  'panel.login.submit.login': 'Entrar',

  'panel.login.submit.recover': 'Recuperar com o código',

  'panel.login.submit.setup': 'Ativar e entrar',

  'panel.login.submit.totp': 'Confirmar',

  'panel.login.title': 'Painel da empresa',

  'panel.login.totpCode':
    'Coloque o código de seis dígitos do seu app de autenticação.',

  'panel.login.totpRequired':
    'O segundo passo é obrigatório. Escaneie o código com seu app de autenticação.',

  'panel.login.weakPassword': 'A senha não cumpre os mínimos.',

  'panel.login.website': 'Site (opcional)',

  'panel.members.add': 'Designar',

  'panel.members.empty': 'Ninguém designado ainda.',

  'panel.members.hint':
    'Quais pessoas do JobIt fazem parte da sua empresa. Aparecem no perfil; não entram no painel nem publicam por estarem aqui.',

  'panel.members.placeholder': '@handle do JobIt',

  'panel.members.remove': 'Remover {name}',

  'panel.members.title': 'Membros',

  'panel.metrics.alerts':
    'Alertas por e-mail: avisamos se uma oferta tiver um pico de visualizações e ninguém sair para o anúncio, ou se ficar uma semana sem uma visita.',

  'panel.metrics.alertsNoEmail':
    'Você não tem nenhum e-mail verificado: sem um não podemos avisar.',

  'panel.metrics.alertsOff': 'Desligar alertas',

  'panel.metrics.alertsOn': 'Ligar alertas',

  'panel.metrics.applies': 'Candidaturas',

  'panel.metrics.appliesHint': 'Candidaturas confirmadas',

  'panel.metrics.before': 'Antes: {n} · sem base para comparar',

  'panel.metrics.byCategory': 'Por área',

  'panel.metrics.byOffer': 'Por publicação',

  'panel.metrics.chart': 'Visualizações, cliques e candidaturas por dia',

  'panel.metrics.clicks': 'Cliques no anúncio',

  'panel.metrics.clicksHint': 'Cliques para o anúncio original',

  'panel.metrics.days': '{n} dias',

  'panel.metrics.emptyActivity': 'Sem atividade nesta janela.',

  'panel.metrics.emptyWindow': 'Ainda não há atividade nesta janela.',

  'panel.metrics.funnel':
    'Funil: visualizações → cliques no anúncio → candidaturas',

  'panel.metrics.funnelHint':
    'A porcentagem é a parte que passou ao passo seguinte. Um clique é sair para o anúncio original; a candidatura conta só se a pessoa confirmar que enviou, então é um piso e não um total.',

  'panel.metrics.keywords': 'Palavras-chave das suas publicações',

  'panel.metrics.keywordsHint':
    'As habilidades que seus anúncios nomeiam. São as que o recomendador usa para aproximar quem busca o que você oferece.',

  'panel.metrics.mostApplied': 'Mais candidaturas',

  'panel.metrics.mostViewed': 'Seus cargos mais vistos',

  'panel.metrics.noApplies': 'Ainda não há candidaturas nesta janela.',

  'panel.metrics.noBefore': 'Sem dados do período anterior',

  'panel.metrics.noBeforeRange':
    'Não há atividade registrada entre {from} e {to}, então não há variação para mostrar.',

  'panel.metrics.noSearches': 'Ainda não há buscas registradas nesta janela.',

  'panel.metrics.noViews': 'Ainda não há visualizações nesta janela.',

  'panel.metrics.offersOne': '{n} oferta',

  'panel.metrics.offersOther': '{n} ofertas',

  'panel.metrics.perDay': 'Atividade por dia',

  'panel.metrics.previousValue': '(antes {n})',

  'panel.metrics.privacy':
    'Estes números são contadores agregados —por oferta e por dia— e buscas anônimas: dizem quantas vezes, nunca quem. Saem do mesmo envio anônimo de estatísticas que a pessoa pode desligar, então são uma amostra de quem o mantém ligado.',

  'panel.metrics.published': 'Publicadas',

  'panel.metrics.searched': 'Cargos mais buscados no JobIt',

  'panel.metrics.views': 'Visualizações',

  'panel.metrics.viewsBefore': 'visualizações antes',

  'panel.metrics.viewsHint': 'Visualizações da página',

  'panel.offer.archived': 'Arquivada',

  'panel.offer.draft': 'Rascunho',

  'panel.offer.published': 'Publicada',

  'panel.offers.all': 'Todas',

  'panel.offers.archive': 'Arquivar',

  'panel.offers.backToDraft': 'Voltar a rascunho',

  'panel.offers.edit': 'Editar',

  'panel.offers.empty': 'Você ainda não publicou nada.',

  'panel.offers.emptyFilter': 'Nada nesse estado.',

  'panel.offers.noExperience': 'sem experiência',

  'panel.offers.notApproved': 'Sua empresa ainda não está aprovada',

  'panel.offers.publish': 'Publicar',
  'panel.offers.questions': 'Perguntas',
  'panel.offers.applications': 'Candidaturas',
  'panel.offers.boost': 'Destacar por {days} dias ($ {price})',
  'panel.offers.featuredUntil': 'Em destaque até {date}',
  'panel.apps.intro':
    'Descartar apaga a candidatura do servidor e avisa a pessoa. As respostas ficam criptografadas até 30 dias depois do encerramento da vaga.',
  'panel.apps.any': 'Qualquer',
  'panel.apps.emptyFilter': 'Ninguém respondeu assim.',
  'panel.apps.empty': 'Ainda ninguém se candidatou pelo JobIt.',
  'panel.apps.discardPicked': 'Descartar marcadas ({n})',
  'panel.apps.discardPickedSure': 'Confirmar: descartar {n}',
  'panel.apps.discardUnmet': 'Descartar as que não cumprem ({n})',
  'panel.apps.discardUnmetSure': 'Confirmar: descartar as que não cumprem',
  'panel.apps.unmetSuffix': ' · não cumpre',
  'panel.apps.loadError': 'Não pôde ser carregado.',
  'panel.apps.discardError': 'Não pôde ser descartado.',
  'panel.q.title': 'Perguntas e requisitos',
  'panel.q.intro':
    'Quem busca as vê antes de se candidatar. Uma resposta que descarta é um requisito: permite filtrar sem ler uma por uma.',
  'panel.q.typeLabel': 'Tipo de pergunta',
  'panel.q.typeYesNo': 'Sim / Não',
  'panel.q.typeChoice': 'Opção',
  'panel.q.typeText': 'Texto curto',
  'panel.q.removeQuestion': 'Remover pergunta',
  'panel.q.questionPlaceholder': 'A pergunta',
  'panel.q.optionPlaceholder': 'Opção {n}',
  'panel.q.discards': 'Descarta',
  'panel.q.removeOption': 'Remover opção',
  'panel.q.addOption': 'Opção',
  'panel.q.discardIf': 'Descarta se responder',
  'panel.q.nothing': 'Nada',
  'panel.q.addQuestion': 'Adicionar pergunta',
  'panel.q.save': 'Salvar perguntas',
  'panel.q.saved': 'Salvas.',
  'panel.q.failed': 'não foi possível',

  'panel.offers.salaryFrom': 'a partir de {value}',

  'panel.offers.salaryRange': '{from} a {to}',

  'panel.offers.salaryUpTo': 'até {value}',

  'panel.pending':
    'Sua conta está pendente de aprovação. Você pode carregar suas ofertas como rascunho e elas saem no quadro assim que aprovarmos.',

  'panel.phone.country': 'País do telefone',

  'panel.phone.noMatch': 'Nenhum país com esse nome.',

  'panel.phone.search': 'Buscar país',

  'panel.phone.searchPlaceholder': 'Buscar país…',

  'panel.privacy.description':
    'O que aparece no perfil público da empresa. O que você desligar não é publicado, mesmo que esteja carregado.',

  'panel.privacy.email': 'E-mail de contato',

  'panel.privacy.emailHint': 'O e-mail público da empresa.',

  'panel.privacy.members': 'Membros',

  'panel.privacy.membersHint': 'Quais pessoas do JobIt fazem parte da empresa.',

  'panel.privacy.phone': 'Telefone',

  'panel.privacy.phoneHint': 'O número de contato.',

  'panel.privacy.website': 'Site',

  'panel.privacy.websiteHint': 'Só se o domínio estiver verificado.',

  'panel.qr.expand': 'Ampliar o código QR',

  'panel.qr.expanded': 'Código QR ampliado',

  'panel.qr.label': 'Código QR para o app de autenticação',

  'panel.register.contacto': 'Contato',

  'panel.register.contactoHint':
    'Por onde escrevemos para avisar quando aprovarmos o cadastro.',

  'panel.register.empresa': 'Empresa',

  'panel.register.empresaHint': 'Como sua empresa se chama e onde encontrá-la.',

  'panel.register.seguridad': 'Segurança',

  'panel.register.seguridadHint': 'A senha com que você vai entrar no painel.',

  'panel.remote.hybrid': 'Híbrido',

  'panel.remote.onSite': 'Presencial',

  'panel.remote.remote': 'Remoto',

  'panel.reset.failed': 'não foi possível trocar',

  'panel.reset.hint':
    'Com a senha nova você vai ter que ativar o segundo passo de novo.',

  'panel.reset.submit': 'Salvar e entrar',

  'panel.reset.title': 'Escolha uma senha nova',

  'panel.route.otherCompany':
    'Este endereço é de outra empresa: trouxemos você para o seu.',

  'panel.url': 'https://…',

  'panel.save': 'Salvar',

  'panel.save.error': 'Não foi possível salvar.',

  'panel.save.pending': 'Sem conexão. Salva quando a conexão voltar.',

  'panel.save.retry': 'Tentar de novo',

  'panel.save.saving': 'Salvando…',

  'panel.saved': 'Salvo.',

  'panel.security.noTotpBody':
    'O servidor ainda não tem a verificação em duas etapas ativada: sua empresa não é visível e não pode publicar vagas até ela entrar. Você poderá ativá-la assim que o servidor suportar.',

  'panel.security.noTotpTitle': 'Falta ativar a verificação em duas etapas',

  'panel.security.appCode': 'Código do app (2FA)',

  'panel.security.codes':
    'Guarde estes códigos de recuperação. Não aparecem de novo.',

  'panel.security.confirmPassword': 'Confirme com sua senha',

  'panel.security.deactivate.after':
    ' para escolher uma senha nova e entrar de novo. Expira em 30 minutos.',

  'panel.security.deactivate.afterEmails': ': é a única porta de volta.',

  'panel.security.deactivate.before':
    'A conta ficou desativada. Enviamos um link para',

  'panel.security.deactivate.beforeEmails':
    'Para desativar a conta primeiro carregue e verifique um e-mail de recuperação na seção',

  'panel.security.deactivate.description':
    'Desliga a conta e suas publicações até você recuperá-la pelo e-mail alternativo. Não apaga nada: você volta quando quiser.',

  'panel.security.deactivate.submit': 'Desativar a conta',

  'panel.security.deactivate.title': 'Desativar conta',

  'panel.security.deactivate.warning':
    'Suas publicações param de aparecer e você não vai poder entrar até recuperar a conta.',

  'panel.security.enterAgain': 'Entrar de novo',

  'panel.security.lockdown.description':
    'Se você acha que mais alguém tem acesso, encerre a sessão em todos os dispositivos e renove seus códigos de recuperação.',

  'panel.security.lockdown.done':
    'A sessão foi encerrada em todos os dispositivos, incluindo este. Entre de novo com sua senha e seu segundo passo.',

  'panel.security.lockdown.open': 'Encerrar sessão em todos os dispositivos',

  'panel.security.lockdown.submit': 'Fechar tudo e renovar códigos',

  'panel.security.lockdown.title': 'Sessões e emergência (lockdown)',

  'panel.security.password.change': 'Trocar senha',

  'panel.security.password.current': 'Senha atual',

  'panel.security.password.description':
    'Para trocá-la são necessários sua senha atual, o código do seu app de autenticação e um código que enviamos ao e-mail verificado.',

  'panel.security.password.done': 'Senha trocada.',

  'panel.security.password.emailCode': 'Código do e-mail',

  'panel.security.password.mismatch': 'As senhas não coincidem.',

  'panel.security.password.next': 'Senha nova',

  'panel.security.password.repeat': 'Repita a senha nova',

  'panel.security.password.resend': 'Reenviar',

  'panel.security.password.sendCode': 'Enviar código',

  'panel.security.password.sentHint':
    'Vai para o primeiro e-mail verificado da empresa.',

  'panel.security.password.sentTo': 'Código enviado para {email}.',

  'panel.security.password.title': 'Senha',

  'panel.security.passwordLabel': 'Senha',

  'panel.security.totp.active': 'segundo passo está ativo',

  'panel.security.totp.after':
    'e é obrigatório. Restam {n} códigos de recuperação sem usar.',

  'panel.security.totp.before': 'O',

  'panel.security.totp.change': 'Trocar 2FA',

  'panel.security.totp.confirm': 'Confirmar troca',

  'panel.security.totp.description':
    'O código do seu app de autenticação. Troque se quiser passá-lo a outro telefone ou se achar que mais alguém o tem.',

  'panel.security.totp.done':
    'Segundo passo trocado. A sessão nos outros dispositivos foi encerrada e seus códigos de recuperação foram renovados.',

  'panel.security.totp.manual':
    'Não consegue escanear? Digite esta chave à mão:',

  'panel.security.totp.newCode': 'Código do app novo',

  'panel.security.totp.off':
    'O segundo passo ainda não está ativo nesta conta.',

  'panel.security.totp.scan':
    'Escaneie o código com o app de autenticação e digite os seis dígitos para confirmar a troca. O código antigo continua valendo até você confirmar.',

  'panel.security.totp.title': 'Segundo passo (2FA)',

  'panel.service.draft': 'Rascunho',

  'panel.service.pending': 'Esperando',

  'panel.service.published': 'Publicado',

  'panel.service.suspended': 'Suspenso',

  'panel.socials.description':
    'Coloque o usuário ou o link completo, tanto faz: descobrimos qual é e montamos o endereço.',

  'panel.socials.placeholder': '{network}: usuário ou link',

  'panel.socials.title': 'Redes sociais',

  'panel.tab.account': 'Empresa',

  'panel.tab.metrics': 'Resumo',

  'panel.tab.offers': 'Publicações',

  'panel.verify.billing': 'E-mail de faturamento verificado.',

  'panel.verify.contact': 'E-mail de contato verificado.',

  'panel.verify.error':
    'Não conseguimos verificar o e-mail: o link expirou ou não vale.',

  'panel.verify.ok': 'E-mail verificado.',

  'panel.verify.recovery': 'E-mail de recuperação verificado.',

  'panel.verify.support': 'E-mail de suporte verificado.',

  'panel.verifyDomain.after':
    '. O site fica verificado enquanto o registro existir; é conferido de novo a cada 24 horas.',

  'panel.verifyDomain.before': 'Carregue este registro TXT no DNS de',

  'panel.verifyDomain.check': 'Verificar agora',

  'panel.verifyDomain.copy': 'Copiar o valor',

  'panel.verifyDomain.name': 'Nome',

  'panel.verifyDomain.notFound': 'Não encontramos o registro.',

  'panel.verifyDomain.ok': 'Pronto: o domínio ficou verificado.',

  'panel.verifyDomain.notPublic':
    'Até verificar, sua empresa não é pública: não aparece no diretório, não tem página pública e não publica vagas.',

  'panel.verifyDomain.value': 'Valor',

  'panel.verifyDomain.verified': 'Domínio verificado',

  'admin.admins.cancel': 'Cancelar',
  'admin.admins.copied': 'Copiado',
  'admin.admins.copy': 'Copiar',
  'admin.admins.created': 'Criado em {date}',
  'admin.admins.hint':
    'Quem pode entrar no painel. Cada conta tem a sua senha e o seu próprio segundo passo. Um link de convite serve uma só vez e vence em 48 horas.',
  'admin.admins.invite': 'Criar link de convite',
  'admin.admins.inviteExpires': 'Vence em {date} (UTC) e serve uma só vez.',
  'admin.admins.inviteLink': 'Link de convite',
  'admin.admins.inviteReady':
    'Link criado. Aparece uma só vez: copie agora e envie para quem você está convidando.',
  'admin.admins.invitedBy': 'convidado por {name}',
  'admin.admins.revoke': 'Revogar',
  'admin.admins.revokeConfirm':
    'Revogar encerra todas as sessões e essa conta não volta a entrar. Não dá para desfazer.',
  'admin.admins.revokeYes': 'Sim, revogar',
  'admin.admins.revoked': 'Revogado em {date}',
  'admin.admins.title': 'Admins',
  'admin.admins.you': 'você',
  'admin.company.add': 'Adicionar empresa',

  'admin.company.approve': 'Aprovar',

  'admin.company.create': 'Criar',

  'admin.company.email': 'E-mail',

  'admin.company.name': 'Nome',

  'admin.company.notes': 'Notas internas',

  'admin.company.pendingHint': 'Entra como pendente',

  'admin.company.saveNote': 'Salvar nota',

  'admin.company.site': 'Site',

  'admin.company.website': 'https://empresa.com',

  'admin.company.websiteLabel': 'Site',

  'admin.company.suspend': 'Suspender',

  'admin.count': '{n} empresas',

  'admin.countOne': '1 empresa',

  'admin.empty': 'Ainda não há empresas. Adicione a primeira.',

  'admin.emptyFilter': 'Nada que combine com isso.',

  'admin.form.invalidCode': 'O código tem seis dígitos.',
  'admin.form.invalidPassword': 'A senha precisa de pelo menos 10 caracteres.',
  'admin.form.missing': 'Falta preencher este campo.',
  'admin.form.summaryInvalid': 'Precisa de ajuste:',
  'admin.form.summaryMissing': 'Falta preencher:',
  'admin.gsc.clicks': 'Cliques',

  'admin.gsc.empty': 'O Google ainda não devolveu consultas de {from} a {to}.',

  'admin.gsc.failed': 'não foi possível ler',

  'admin.gsc.hint':
    'Consultas que levaram ao JobIt desde o Google Search Console. Opcional.',

  'admin.gsc.impressions': 'Impr.',

  'admin.gsc.off':
    'Desligado. Liga-se com GSC_SITE_URL e GSC_SERVICE_ACCOUNT_FILE em api/.env; o guia está em docs/search-console.md.',

  'admin.gsc.position': 'Pos.',

  'admin.gsc.ctr': 'CTR',

  'admin.gsc.query': 'Consulta',

  'admin.gsc.pagesTitle': 'Páginas',

  'admin.gsc.page': 'Página',

  'admin.gsc.title': 'Buscas no Google',

  'admin.gsc.totals':
    '{from} a {to} · {clicks} cliques e {impressions} impressões nas {rows} consultas acima.',

  'admin.invite.hint':
    'Escolha seu usuário e sua senha e ative o segundo passo. O link serve uma só vez.',
  'admin.invite.invalid':
    'Este link não vale ou venceu. Peça um novo a quem convidou você.',
  'admin.invite.title': 'Você foi convidado para o painel',
  'admin.invite.toLogin': 'Ir para a entrada',
  'admin.login.back': 'Voltar',
  'admin.login.code': 'Código de seis dígitos',
  'admin.login.codeHint':
    'Abra seu app de autenticação e digite o código atual.',
  'admin.login.failed': 'não foi possível entrar',

  'admin.login.hint': 'Administração de empresas. Nada aqui é público.',

  'admin.login.next': 'Continuar',
  'admin.login.password': 'Chave',

  'admin.login.submit': 'Entrar',

  'admin.login.title': 'Painel do JobIt',

  'admin.login.username': 'Usuário',
  'admin.offer.stuck':
    'A empresa não está aprovada, então isto não sai no quadro.',

  'admin.offers.approveFirst': 'Primeiro aprove uma empresa',

  'admin.offers.company': 'Empresa…',

  'admin.offers.create': 'Criar',

  'admin.offers.draftHint': 'Nasce como rascunho',

  'admin.offers.empty': 'Ainda não há ofertas próprias.',

  'admin.offers.noCompany':
    'Aprove uma empresa e você poderá publicar ofertas para ela.',

  'admin.offers.publish': 'Publicar oferta',

  'admin.search': 'Buscar',

  'admin.services.approve': 'Aprovar',

  'admin.services.autoRejected':
    'O filtro devolveu a rascunho sozinho. Ainda pode ser aprovado.',

  'admin.services.deleted': 'conta apagada',

  'admin.services.demote': 'Baixar',

  'admin.services.edited': ' · corrigida',

  'admin.services.empty': 'Não há nada para revisar.',

  'admin.services.extra': 'Extra: ',

  'admin.services.flagged': '{n} avaliações denunciadas',

  'admin.services.flaggedOne': 'Uma avaliação denunciada',

  'admin.services.keep': 'Deixá-la',

  'admin.services.noText': 'Sem texto: é só a nota.',

  'admin.services.reject': 'Rejeitar',

  'admin.services.reply': 'Respondeu: {text}',

  'admin.services.reported': '{n} com denúncias',

  'admin.services.reviewHint':
    'Baixá-la tira da média. Deixá-la só fecha a denúncia.',

  'admin.services.waiting': '{n} serviços esperando',

  'admin.services.waitingOne': '1 serviço esperando',

  'admin.boosts.lead':
    'Destaques à mão, sem cobrança ainda: aparecer antes na lista, sempre marcado. Um destaque vence sozinho no dia indicado na sua linha.',

  'admin.boosts.empty': 'Não há serviços publicados para destacar.',

  'admin.boosts.activeTitle': 'Destaques agora',

  'admin.boosts.activeEmpty': 'Nenhum agora.',

  'admin.boosts.allTitle': 'Serviços publicados',

  'admin.boosts.until': 'até {date}',

  'admin.boosts.days': 'Dias de destaque',

  'admin.boosts.daysOption': '{n} dias',

  'admin.boosts.grant': 'Destacar',

  'admin.boosts.extend': 'Estender',

  'admin.boosts.revoke': 'Remover',

  'admin.boosts.revokeAria': 'Remover o destaque de {title}',
  'admin.boosts.services': 'Serviços',
  'admin.boosts.offers': 'Vagas',
  'admin.boosts.offersEmpty': 'Não há vagas publicadas para destacar.',
  'admin.boosts.offersAll': 'Vagas publicadas',

  'admin.treg.lead':
    'Plano premium de contas de usuário: cota maior para a chave compartilhada do Treg. Até existir cobrança ele é concedido à mão; vence sozinho por data.',
  'admin.treg.handle': 'Handle da conta',
  'admin.treg.handlePlaceholder': 'faku',
  'admin.treg.days': 'Dias de plano',
  'admin.treg.grant': 'Conceder plano',
  'admin.treg.until': 'até {date}',
  'admin.treg.activeTitle': 'Planos vigentes',
  'admin.treg.activeEmpty': 'Nenhum agora.',
  'admin.treg.expiredTitle': 'Planos vencidos',
  'admin.treg.revoke': 'Remover',
  'admin.treg.revokeAria': 'Remover o plano de {handle}',
  'admin.treg.empty': 'Ainda não há planos concedidos.',
  'admin.treg.invalid': 'Digite o handle de uma conta',

  'admin.setup.finish': 'Criar a conta',
  'admin.setup.hint':
    'Ainda não há administradores. Para reivindicar o painel é preciso provar que se tem acesso ao servidor.',
  'admin.setup.manual': 'Ou digite esta chave à mão no app:',
  'admin.setup.notReady':
    'O painel está desligado: o servidor não tem JOBIT_SECRET_KEY_FILE. Sem a chave de criptografia ninguém consegue entrar nem configurar.',
  'admin.setup.password': 'Escolha uma senha',
  'admin.setup.passwordHint':
    'Pelo menos 10 caracteres, com mais de um tipo (maiúsculas, minúsculas, números ou símbolos).',
  'admin.setup.proof': 'Token do servidor ou senha herdada',
  'admin.setup.proofHint':
    'O token está no arquivo admin-setup.token, ao lado do banco de dados. Em uma instalação que já tinha painel, a senha de ADMIN_PASSWORD_HASH também vale.',
  'admin.setup.qrHint':
    'Escaneie o QR com seu app de autenticação e digite o código. A conta só é criada quando o código é confirmado.',
  'admin.setup.start': 'Continuar',
  'admin.setup.title': 'Primeira configuração',
  'admin.setup.username': 'Escolha um usuário',
  'admin.tab.admins': 'Admins',
  'admin.changelog.lead':
    'Todas as versões, incluindo as internas que não aparecem em público.',
  'admin.tab.changelog': 'Changelog',
  'admin.tab.companies': 'Empresas',

  'admin.tab.featured': 'Destaques',
  'admin.tab.feedback': 'Feedback',

  'admin.tab.metrics': 'Métricas',

  'admin.tab.offers': 'Ofertas',

  'admin.tab.services': 'Serviços',

  'admin.tab.treg': 'Treg',

  'admin.tab.usage': 'Uso',
  'admin.feedback.lead':
    'O que reporta quem usa o app: bugs, ideias ou outra coisa.',
  'admin.feedback.empty': 'Ainda não chegou feedback.',
  'admin.feedback.loading': 'Carregando feedback…',
  'admin.feedback.refresh': 'Atualizar',
  'admin.feedback.failed': 'Não foi possível carregar o feedback.',
  'admin.feedback.open': 'Aberto',
  'admin.feedback.resolved': 'Resolvido',
  'admin.feedback.times': '{count} vezes',
  'admin.feedback.reports': 'Ver {count} relatos',
  'admin.feedback.resolve': 'Marcar resolvido',
  'admin.feedback.reopen': 'Reabrir',
  'admin.feedback.status.open': 'Aberto',
  'admin.feedback.status.in_progress': 'Em andamento',
  'admin.feedback.status.resolved': 'Resolvido',
  'admin.feedback.status.dismissed': 'Descartado',
  'admin.feedback.changeStatus': 'Alterar status',
  'admin.feedback.columnEmpty': 'Sem relatos.',
  'admin.feedback.boardLabel': 'Quadro de feedback por status',
  'admin.feedback.userStatus.active': 'Conta ativa',
  'admin.feedback.userStatus.suspended': 'Conta suspensa',
  'admin.feedback.userStatus.unknown': 'Conta em outro estado',
  'admin.feedback.tab.report': 'Relato',
  'admin.feedback.tab.context': 'Contexto',
  'admin.feedback.tab.person': 'Pessoa',
  'admin.feedback.tab.comments': 'Comentários',
  'admin.feedback.detailSections': 'Seções do relato',
  'admin.feedback.contextEmpty': 'Sem contexto adicional.',
  'admin.feedback.screenshotZoom': 'Ampliar captura',
  'admin.feedback.screenshotClose': 'Fechar captura',
  'admin.feedback.kind.bug': 'Problema',
  'admin.feedback.kind.idea': 'Ideia',
  'admin.feedback.kind.other': 'Outro',
  'admin.feedback.kind.report': 'Conteúdo',
  'admin.feedback.contact': 'Contato',
  'admin.feedback.url': 'Página',
  'admin.feedback.element': 'Elemento marcado',
  'admin.feedback.openDetail': 'Abrir',
  'admin.feedback.close': 'Fechar',
  'admin.feedback.detailTitle': 'Detalhes do relato',
  'admin.feedback.profile': 'Perfil',
  'admin.feedback.anonymous': 'Relato anônimo',
  'admin.feedback.anonymousHint': 'A pessoa não estava conectada ao relatar.',
  'admin.feedback.userLabel': 'Usuário',
  'admin.feedback.displayName': 'Nome',
  'admin.feedback.statusLabel': 'Estado',
  'admin.feedback.accountCreated': 'Conta criada',
  'admin.feedback.email': 'E-mail',
  'admin.feedback.emailVerified': 'Verificado',
  'admin.feedback.emailNotVerified': 'Não verificado',
  'admin.feedback.hasEmail': 'E-mail cadastrado',
  'admin.feedback.noEmail': 'Sem e-mail cadastrado',
  'admin.feedback.twoFactor': 'Verificação em duas etapas',
  'admin.feedback.twoFactorOn': 'Ativada',
  'admin.feedback.twoFactorOff': 'Desativada',
  'admin.feedback.activity': 'Atividade',
  'admin.feedback.lastSeen': 'Última atividade',
  'admin.feedback.neverSeen': 'Sem atividade registrada',
  'admin.feedback.devices': 'Dispositivos',
  'admin.feedback.deviceEmpty': 'Nenhum dispositivo registrado.',
  'admin.feedback.services': 'Serviços',
  'admin.feedback.servicesCount': '{published} de {total} publicados',
  'admin.feedback.reviews': 'Avaliações',
  'admin.feedback.applications': 'Candidaturas',
  'admin.feedback.feedbackSent': 'Relatos enviados',
  'admin.feedback.syncedAt': 'Dados sincronizados',
  'admin.feedback.notSynced': 'Não sincronizado',
  'admin.feedback.context': 'Contexto',
  'admin.feedback.pageTitle': 'Título da página',
  'admin.feedback.viewport': 'Tela',
  'admin.feedback.viewportSize': '{width}×{height}',
  'admin.feedback.scroll': 'Rolagem',
  'admin.feedback.scrollPosition': '{x}, {y}',
  'admin.feedback.actions': 'Ações recentes',
  'admin.feedback.actionsEmpty': 'Nenhuma ação registrada.',
  'admin.feedback.selector': 'Seletor',
  'admin.feedback.role': 'Função',
  'admin.feedback.tag': 'Tag',
  'admin.feedback.elementText': 'Texto',
  'admin.feedback.rect': 'Retângulo',
  'admin.feedback.screenshot': 'Captura',
  'admin.feedback.screenshotAlt': 'Captura enviada com o relato',
  'admin.feedback.screenshotEmpty': 'Sem captura.',
  'admin.feedback.screenshotOpen':
    'Toque na captura para vê-la em tamanho completo.',
  'admin.feedback.comments': 'Comentários',
  'admin.feedback.commentsCount': '{count} comentários',
  'admin.feedback.commentsCountOne': '1 comentário',
  'admin.feedback.commentsCountMany': '{count} comentários',
  'admin.feedback.commentsEmpty': 'Ainda não há comentários.',
  'admin.feedback.commentLabel': 'Adicionar um comentário',
  'admin.feedback.commentPlaceholder': 'Escreva um comentário para a equipe…',
  'admin.feedback.commentSend': 'Enviar comentário',
  'admin.feedback.commentSending': 'Enviando…',
  'admin.feedback.commentEmptyError': 'Escreva um comentário antes de enviar.',
  'admin.feedback.commentFailed': 'Não foi possível enviar o comentário.',

  'admin.title': 'JobIt · Painel',

  'admin.usage.activity': 'Atividade',

  'admin.usage.activityNote':
    'Uma faixa por contagem; passe por um dia para ver os números.',

  'admin.usage.applications': 'Candidaturas',

  'admin.usage.applies': 'Cliques em candidatar-se',

  'admin.usage.categories': 'Áreas em que se candidatam',

  'admin.usage.categoriesNote': 'A área da oferta em que se clicou.',

  'admin.usage.channels': 'Meios de contato',

  'admin.usage.channelsEmpty': 'Nenhum contato.',

  'admin.usage.channelsNote': 'Por onde se entra em contato, nunca quem.',

  'admin.usage.closed': 'Fechadas',

  'admin.usage.dayTitle':
    '{day} · {summaries} resumos · {searches} buscas · {applies} candidatar',

  'admin.usage.demand': 'Áreas com mais demanda',

  'admin.usage.demandNote': 'Buscas, visualizações e contatos por área.',

  'admin.usage.education': 'Nível de escolaridade',

  'admin.usage.educationEmpty': 'Ninguém carregou seu nível.',

  'admin.usage.educationNote': 'O que carregou quem enviou o resumo.',

  'admin.usage.empty': 'Sem resultados',

  'admin.usage.emptyRoles': 'Buscas sem resultados',

  'admin.usage.emptyRolesEmpty': 'Toda busca devolveu algo.',

  'admin.usage.emptyRolesNote': 'O que se busca e o quadro não tem.',

  'admin.usage.filter.category': 'Área',

  'admin.usage.filter.days': 'Antiguidade',

  'admin.usage.filter.department': 'Departamento',

  'admin.usage.filter.jobType': 'Jornada',

  'admin.usage.filter.level': 'Nível',

  'admin.usage.filter.noExperience': 'Sem experiência',

  'admin.usage.filter.q': 'Texto',

  'admin.usage.filter.remote': 'Modalidade',

  'admin.usage.filter.salary': 'Salário',

  'admin.usage.filter.sort': 'Ordem',

  'admin.usage.filter.source': 'Fonte',

  'admin.usage.filters': 'Filtros usados',

  'admin.usage.filtersEmpty': 'Ninguém filtrou ainda.',

  'admin.usage.filtersNote': 'Quais se usam, nunca com qual valor.',

  'admin.usage.interviews': 'Entrevistas',

  'admin.usage.jobs': 'Ofertas mais clicadas',

  'admin.usage.jobsEmpty': 'Nenhum clique em candidatar-se.',

  'admin.usage.jobsNote': 'Quantas vezes o anúncio original foi aberto.',

  'admin.usage.notLoaded': 'Sem carregar',

  'admin.usage.nothing': 'Nada ainda.',

  'admin.usage.ofTotal': 'de {n}',

  'admin.usage.privacy':
    'Vem de stats.jsonl e events.jsonl, escritos sem identificador e com o dia e nunca a hora: são linhas contadas, não pessoas.',

  'admin.usage.quiet':
    'Ainda não chegou nada nesta janela. Enche sozinho quando alguém usa o app com o interruptor de estatísticas ligado.',

  'admin.usage.refresh': 'Atualizar',

  'admin.usage.roles': 'O que se busca',

  'admin.usage.rolesEmpty': 'Ninguém buscou ainda.',

  'admin.usage.rolesNote': 'O cargo que nomeia o que foi digitado.',

  'admin.usage.saved': 'Guardadas',

  'admin.usage.searches': 'Buscas',

  'admin.usage.sections': 'Áreas mais vistas',

  'admin.usage.sectionsEmpty': 'Ninguém abriu seções ainda.',

  'admin.usage.sectionsNote':
    'Qual seção principal foi aberta, sem URL nem filtros.',

  'admin.usage.serviceContacted': 'Contatados',

  'admin.usage.serviceContacts': '{n} contatos',

  'admin.usage.servicePublished': 'Publicados',

  'admin.usage.serviceSearches': 'Buscas de serviços',

  'admin.usage.serviceViewed': 'Vistos',

  'admin.usage.serviceViews': '{n} visualizações',

  'admin.usage.sources': 'Fontes',

  'admin.usage.sourcesEmpty': 'Ninguém guardou ofertas ainda.',

  'admin.usage.sourcesNote': 'As fontes do que ficou guardado.',

  'admin.usage.summaries': 'Resumos diários',

  'admin.usage.summariesNote': 'um por navegador por dia',

  'admin.usage.top': 'Serviços mais vistos',

  'admin.usage.topEmpty': 'Nenhum recebeu visitas.',

  'admin.usage.topNote': 'Por contatos e depois por visualizações.',

  'admin.usage.tracking.apply': 'Candidatar-se',

  'admin.usage.unmet': 'Áreas sem serviços',

  'admin.usage.unmetEmpty': 'Toda área buscada tem serviços.',

  'admin.metrics.offers': 'Ofertas',
  'admin.metrics.offersActive': 'Ofertas ativas hoje',
  'admin.metrics.offersNew': 'Novas no intervalo',
  'admin.metrics.newPerDay': 'Novas por dia',
  'admin.metrics.bySource': 'Por fonte',
  'admin.metrics.byCategory': 'Por área',
  'admin.metrics.byDepartment': 'Por departamento',
  'admin.metrics.noExperience': 'Sem experiência',
  'admin.metrics.withSalary': 'Com salário publicado',
  'admin.metrics.salaryMedian': 'Salário mediano (ponto médio da faixa)',
  'admin.metrics.companies': 'Empresas',
  'admin.metrics.companiesTotal': 'No diretório',
  'admin.metrics.withAccount': 'Com conta no painel',
  'admin.metrics.directoryOnly': 'Só no diretório',
  'admin.metrics.verifiedDomain': 'Com domínio verificado',
  'admin.metrics.publishedByCompanies': 'Vagas próprias publicadas',
  'admin.metrics.newCompanies': 'Empresas novas no intervalo',
  'admin.metrics.demand': 'Demanda',
  'admin.metrics.method':
    'Eventos por dia, sem usuários únicos: o JobIt não identifica pessoas, então ninguém pode contar quantas foram.',
  'admin.metrics.offerViews': 'Visualizações de vagas',
  'admin.metrics.offerClicks': 'Cliques no anúncio original',
  'admin.metrics.confirmedApplies': 'Candidaturas confirmadas',
  'admin.metrics.topRoles': 'Cargos mais buscados',
  'admin.metrics.topCategories': 'Áreas mais candidatas',
  'admin.metrics.funnelPerDay':
    'Funil por dia (visualizações, cliques, confirmações)',
  'admin.metrics.services': 'Serviços',
  'admin.metrics.providers': 'Contas que publicam',
  'admin.metrics.newServices': 'Novos no intervalo',
  'admin.metrics.serviceViews': 'Visualizações de serviços',

  'admin.metrics.summaryTitle': 'JobIt · Resumo',
  'admin.metrics.whatIs':
    'O JobIt reúne as vagas de emprego do Uruguai em um só lugar e as ordena pelo que você procura.',
  'admin.metrics.period': 'Período',
  'admin.metrics.generatedOn': 'Gerado em',
  'admin.metrics.servicesPublished': 'Serviços publicados',
  'admin.metrics.servicesPendingReview': 'Serviços pendentes de revisão',
  'admin.metrics.demandEventsPerDay': 'Eventos de demanda por dia',
  'admin.metrics.health': 'Saúde',
  'admin.metrics.lastScrape': 'Última coleta',
  'admin.metrics.uptime': 'API ligada há',
  'admin.metrics.uptimeUnit': 'segundos',
  'admin.metrics.growthWeek': 'vs. semana anterior',
  'admin.metrics.growthMonth': 'vs. mês anterior',
  'admin.metrics.noPrevious': 'sem período anterior',
  'admin.metrics.rangeAll': 'Tudo',
  'admin.metrics.downloadCsv': 'Baixar CSV',
  'admin.metrics.printSummary': 'Resumo imprimível',
  'admin.metrics.printNote':
    'O JobIt não identifica pessoas: os números de uso são eventos por dia. Este resumo não inclui e-mails nem dados de empresas.',
  'admin.metrics.generatedAt': 'Corte de',
  'admin.econ.nav': 'Seções de métricas',
  'admin.econ.summary': 'Resumo',
  'admin.econ.health': 'Serviços e saúde',
  'admin.econ.market': 'Mercado',
  'admin.econ.unit': 'Economia unitária',
  'admin.econ.market.note':
    'Só o lado que paga: buscar trabalho é grátis. Receita anual se as empresas de cada nível pagassem o plano.',
  'admin.econ.market.tam': 'TAM: todas as empresas',
  'admin.econ.market.sam': 'SAM: as que contratam',
  'admin.econ.market.som': 'SOM: alcançáveis em 3 anos',
  'admin.econ.market.companies': '{n} empresas',
  'admin.econ.market.source': 'Empresas ativas: {n}. {label}.',
  'admin.econ.market.registered': 'Contas de empresa hoje: {n}.',
  'admin.econ.unit.note':
    'O que está marcado como dado real vem dos seus pagamentos; o resto são premissas.',
  'admin.econ.unit.ltv': 'LTV',
  'admin.econ.unit.cac': 'CAC',
  'admin.econ.unit.ratio': 'LTV / CAC',
  'admin.econ.unit.payback': 'Retorno',
  'admin.econ.unit.months': '{n} meses',
  'admin.econ.unit.noData': 'Faltam gasto e cadastros',
  'admin.econ.assumptions': 'Premissas',
  'admin.econ.field.monthlyPriceUsd': 'Preço mensal (US$)',
  'admin.econ.field.hiringSharePct': 'Empresas que contratam (%)',
  'admin.econ.field.reachSharePct': 'Alcance em 3 anos (%)',
  'admin.econ.field.grossMarginPct': 'Margem bruta (%)',
  'admin.econ.field.monthlyChurnPct': 'Cancelamentos por mês (%)',
  'admin.econ.field.acquisitionSpendUsd': 'Gasto em aquisição no mês (US$)',
  'admin.econ.field.newPayingCompanies': 'Novos pagantes no mês',
  'admin.econ.improve': 'O que melhorar',
  'admin.econ.improve.note':
    'O que existe hoje, contado ao vivo, e o que fazer.',
  'admin.econ.glossary': 'Glossário',
  'admin.econ.glossary.note': 'O que é cada termo e quanto dá hoje.',
  'admin.econ.assumed': 'Premissa',
  'admin.econ.measured': 'Dado real',
  'admin.econ.now.companies': 'Contas de empresa',
  'admin.econ.now.pro': 'Empresas no plano Pro',
  'admin.econ.now.premium': 'Usuários premium',
  'admin.econ.now.paying': 'Pagaram em 30 dias',
  'admin.econ.now.revenue': 'Receita em 30 dias',
  'admin.econ.tip.noPayments':
    'Ainda não entrou nenhum pagamento: o primeiro passo é cobrar uma empresa e validar o preço.',
  'admin.econ.tip.cacCap':
    'Informe gasto e novos clientes para ver o CAC. Convém não passar de {n} por cliente.',
  'admin.econ.tip.ratioLow':
    'Cada cliente custa caro demais: LTV / CAC está abaixo de 3.',
  'admin.econ.tip.paybackLong':
    'Leva mais de um ano para recuperar o custo de um cliente.',
  'admin.econ.tip.churnHigh':
    'O cancelamento passa de 5 % ao mês: pergunte por que saem antes de captar mais.',
  'admin.econ.tip.somGap':
    'Você tem {n} empresas registradas das {total} que o SOM propõe.',
  'admin.econ.term.tam': 'TAM',
  'admin.econ.term.tam.def':
    'Mercado total: receita anual se todas as empresas do país pagassem o plano.',
  'admin.econ.term.sam': 'SAM',
  'admin.econ.term.sam.def':
    'A parte do TAM que o produto atende: as empresas que contratam.',
  'admin.econ.term.som': 'SOM',
  'admin.econ.term.som.def':
    'A parte do SAM que é realista conquistar em 3 anos. É a meta.',
  'admin.econ.term.ltv': 'LTV',
  'admin.econ.term.ltv.def':
    'Lucro que um cliente deixa enquanto continua pagando.',
  'admin.econ.term.cac': 'CAC',
  'admin.econ.term.cac.def':
    'Custo de conseguir um cliente novo: gasto de captação dividido pelos novos.',
  'admin.econ.term.ratio': 'LTV / CAC',
  'admin.econ.term.ratio.def':
    'Quanto volta de cada valor gasto em captação. Bom: 3 ou mais.',
  'admin.econ.term.payback': 'Retorno',
  'admin.econ.term.payback.def': 'Meses até recuperar o CAC. Bom: menos de 12.',
  'admin.econ.term.churn': 'Churn (cancelamentos)',
  'admin.econ.term.churn.def':
    'Parte dos clientes que para de pagar por mês. Bom: menos de 5 %.',
  'admin.econ.term.margin': 'Margem bruta',
  'admin.econ.term.margin.def':
    'O que sobra de cada venda depois do custo de prestar o serviço.',
  'admin.econ.term.mrr': 'MRR (receita mensal)',
  'admin.econ.term.mrr.def': 'Dinheiro que entrou nos últimos 30 dias.',

  'admin.usage.unmetNote': 'Foram buscadas e não há nem um serviço publicado.',

  'selftest.answer.1': 'Nada',

  'selftest.answer.2': 'Pouco',

  'selftest.answer.3': 'Mais ou menos',

  'selftest.answer.4': 'Bastante',

  'selftest.answer.5': 'Totalmente',

  'selftest.item.e1': 'Sou a alma da festa.',

  'selftest.item.n1': 'Me estresso com facilidade.',

  'selftest.item.a1': 'Me preocupo pouco com as outras pessoas.',

  'selftest.item.c1': 'Sempre chego com tudo preparado.',

  'selftest.item.o1': 'Tenho um vocabulário amplo.',

  'selftest.item.e2': 'Não sou de falar muito.',

  'selftest.item.n2': 'Quase sempre me sinto em calma.',

  'selftest.item.a2': 'As pessoas me interessam.',

  'selftest.item.c2': 'Deixo minhas coisas espalhadas por qualquer lugar.',

  'selftest.item.o2': 'Tenho dificuldade para entender ideias abstratas.',

  'selftest.item.e3': 'Me sinto à vontade entre as pessoas.',

  'selftest.item.n3': 'Me preocupo com as coisas.',

  'selftest.item.a3': 'Digo coisas que ofendem as pessoas.',

  'selftest.item.c3': 'Presto atenção aos detalhes.',

  'selftest.item.o3': 'Tenho uma imaginação vívida.',

  'selftest.item.e4': 'Prefiro ficar em segundo plano.',

  'selftest.item.n4': 'Raramente me sinto triste.',

  'selftest.item.a4': 'Me coloco no lugar das outras pessoas.',

  'selftest.item.c4': 'Desorganizo tudo o que toco.',

  'selftest.item.o4': 'Não me interessam as ideias abstratas.',

  'selftest.item.e5': 'Costumo iniciar as conversas.',

  'selftest.item.n5': 'Fico inquieto com facilidade.',

  'selftest.item.a5': 'Não me interessam os problemas das outras pessoas.',

  'selftest.item.c5': 'Faço as tarefas na hora.',

  'selftest.item.o5': 'Tenho ideias muito boas.',

  'selftest.item.e6': 'Tenho pouco a dizer.',

  'selftest.item.n6': 'Me aborreço com facilidade.',

  'selftest.item.a6': 'Tenho um bom coração.',

  'selftest.item.c6': 'Esqueço com frequência de guardar as coisas no lugar.',

  'selftest.item.o6': 'Não tenho boa imaginação.',

  'selftest.item.e7': 'Em festas falo com muitas pessoas diferentes.',

  'selftest.item.n7': 'Meu humor muda muito.',

  'selftest.item.a7': 'Na verdade não me interessam os outros.',

  'selftest.item.c7': 'Gosto de ordem.',

  'selftest.item.o7': 'Entendo as coisas rápido.',

  'selftest.item.e8': 'Não gosto de chamar a atenção.',

  'selftest.item.n8': 'Tenho mudanças de humor frequentes.',

  'selftest.item.a8': 'Dedico tempo aos outros.',

  'selftest.item.c8': 'Fujo das minhas obrigações.',

  'selftest.item.o8': 'Uso palavras difíceis.',

  'selftest.item.e9': 'Não me incomoda ser o centro das atenções.',

  'selftest.item.n9': 'Me irrito com facilidade.',

  'selftest.item.a9': 'Percebo o que os outros sentem.',

  'selftest.item.c9': 'Sigo um horário.',

  'selftest.item.o9': 'Tiro tempo para refletir sobre as coisas.',

  'selftest.item.e10': 'Fico em silêncio diante de pessoas desconhecidas.',

  'selftest.item.n10': 'Muitas vezes me sinto triste.',

  'selftest.item.a10': 'Faço as pessoas se sentirem à vontade.',

  'selftest.item.c10': 'Sou exigente com meu trabalho.',

  'selftest.item.o10': 'Tenho muitas ideias.',

  'selftest.trait.extroversion': 'Extroversão',

  'selftest.trait.extroversion.low': 'Reserva',

  'selftest.trait.extroversion.high': 'Sociabilidade',

  'selftest.trait.amabilidad': 'Amabilidade',

  'selftest.trait.amabilidad.low': 'Franqueza',

  'selftest.trait.amabilidad.high': 'Cooperação',

  'selftest.trait.responsabilidad': 'Responsabilidade',

  'selftest.trait.responsabilidad.low': 'Flexibilidade',

  'selftest.trait.responsabilidad.high': 'Método',

  'selftest.trait.estabilidad': 'Estabilidade emocional',

  'selftest.trait.estabilidad.low': 'Sensibilidade',

  'selftest.trait.estabilidad.high': 'Serenidade',

  'selftest.trait.apertura': 'Abertura ao novo',

  'selftest.trait.apertura.low': 'Praticidade',

  'selftest.trait.apertura.high': 'Curiosidade',

  'selftest.phrase.mid': 'No meio',

  'selftest.phrase.side': 'Mais perto de {trait}',

  'selftest.reading.extroversion.low':
    'Você rende melhor com calma e aos poucos. Trabalhar sozinho ou em um grupo pequeno pesa menos, e a entrevista costuma pedir um pouco mais de energia do que você põe no dia a dia.',

  'selftest.reading.extroversion.mid':
    'Você se move bem tanto com gente quanto sozinho. Consegue se adaptar a um trabalho de muito contato ou a um mais tranquilo sem que isso pese.',

  'selftest.reading.extroversion.high':
    'Você ganha energia no trato com outras pessoas. Falar, se apresentar e tomar a iniciativa em uma equipe é natural para você.',

  'selftest.reading.amabilidad.low':
    'Você diz as coisas como são e coloca o resultado na frente. Ajuda onde é preciso decidir, negociar ou marcar um limite; vale cuidar do tom com a equipe.',

  'selftest.reading.amabilidad.mid':
    'Você sabe ceder quando é preciso e também defender sua posição. Fica em um ponto médio entre colaborar e marcar sua opinião.',

  'selftest.reading.amabilidad.high':
    'Você se importa com como as pessoas estão e tende a colaborar e ajudar. É uma vantagem onde é preciso cuidar, escutar ou manter um bom clima de trabalho.',

  'selftest.reading.responsabilidad.low':
    'Você se move com flexibilidade e se adapta rápido às mudanças. Manter rotinas e papéis muito rígidos pesa mais; listas e lembretes ajudam.',

  'selftest.reading.responsabilidad.mid':
    'Você combina ordem com espaço para improvisar. Cumpre o que é importante sem precisar que tudo esteja planejado no detalhe.',

  'selftest.reading.responsabilidad.high':
    'Você tende ao método: planeja, cumpre os prazos e cuida dos detalhes. Trabalhos com procedimentos claros e que pedem constância vão parecer naturais para você.',

  'selftest.reading.estabilidad.low':
    'Você sente as coisas com intensidade e os imprevistos mexem com você. Isso também te deixa atento ao que pode dar errado; ajuda escolher ambientes com apoio e ritmos previsíveis.',

  'selftest.reading.estabilidad.mid':
    'Você leva bem a pressão do dia a dia, embora algumas situações pesem mais que outras. É uma base pareja para quase qualquer trabalho.',

  'selftest.reading.estabilidad.high':
    'Você mantém a calma sob pressão e se recupera rápido de um dia ruim. É útil em trabalhos com pressa, reclamações ou muita incerteza.',

  'selftest.reading.apertura.low':
    'Você prefere o conhecido e o concreto: o que já foi testado e funciona. Rende bem onde é preciso fazer as coisas com método e sem rodeios.',

  'selftest.reading.apertura.mid':
    'Ideias novas te interessam sem deixar de lado o prático. Você pode aprender algo diferente ou seguir um procedimento, conforme o trabalho pedir.',

  'selftest.reading.apertura.high':
    'Você é atraído por aprender, imaginar e testar formas diferentes de fazer as coisas. Vai se entediar antes em um trabalho sempre igual do que em um que muda.',

  'selftest.notice.strong': 'Não é um psicotécnico nem um diagnóstico.',

  'selftest.notice.body':
    'É um guia para você se conhecer melhor e pensar que tipo de trabalho fica confortável. Nenhuma empresa vê nem pede, e não substitui a opinião de um profissional.',

  'selftest.intro.saved.before': 'Suas respostas são guardadas',

  'selftest.intro.saved.strong': 'só neste dispositivo',

  'selftest.intro.saved.after':
    ', para você poder pausar e continuar outro dia. Não são enviadas a nenhum servidor, e se você apagar os dados do navegador elas vão junto.',

  'selftest.start': 'Começar',

  'selftest.resume': 'Continuar de onde parei',

  'selftest.restart': 'Começar de zero',

  'selftest.repeat': 'Repetir o teste',

  'selftest.answered': '{n} de {total} respondidas',

  'selftest.part': 'Parte {n} de {total}',

  'selftest.questions.hint':
    'Responda o quanto cada frase te descreve, pensando em como você é em geral e não em um dia específico. Não há respostas certas.',

  'selftest.progress': 'Avanço do teste',

  'selftest.missing.one': 'Esta falta responder.',

  'selftest.missing.prefixOne': 'Ainda falta {n} por responder nesta parte:',

  'selftest.missing.prefixOther': 'Ainda faltam {n} por responder nesta parte:',

  'selftest.missing.item': 'a {n}',

  'selftest.previous': 'Anterior',

  'selftest.next': 'Seguinte',

  'selftest.seeResult': 'Ver meu resultado',

  'selftest.pauseHint':
    'Ao pausar, o que você respondeu fica guardado neste dispositivo.',

  'selftest.section.gente.title': 'Com as pessoas',

  'selftest.section.gente.hint':
    'O quanto você se sente à vontade entre pessoas: conversar, atender, ser notado.',

  'selftest.section.equipo.title': 'Em equipe',

  'selftest.section.equipo.hint':
    'Como você se dá com os outros: cooperar, ouvir, se colocar no lugar do outro.',

  'selftest.section.orden.title': 'Ordem e constância',

  'selftest.section.orden.hint':
    'Como você se organiza: cumprir o que precisa fazer, cuidar dos detalhes, manter a ordem.',

  'selftest.section.presion.title': 'Sob pressão',

  'selftest.section.presion.hint':
    'Como o estresse, a pressa e as mudanças de humor afetam você.',

  'selftest.section.ideas.title': 'Ideias e aprendizado',

  'selftest.section.ideas.hint':
    'Sua curiosidade: imaginar, entender coisas novas e testar outras formas de fazer as coisas.',

  'selftest.section.nav': 'Seções do teste',

  'selftest.section.home': 'Início',

  'selftest.section.result': 'Seu resultado',

  'selftest.section.of': 'Seção {n} de {total}',

  'selftest.section.status.empty': 'Não iniciada',

  'selftest.section.status.partial': '{n} de {total} respondidas',

  'selftest.section.status.complete': 'Completa',

  'selftest.section.time': 'Cerca de {min} min · {total} frases',

  'selftest.section.start': 'Começar',

  'selftest.section.continue': 'Continuar',

  'selftest.section.redo': 'Refazer',

  'selftest.section.pause': 'Pausar e escolher outra',

  'selftest.section.finish': 'Concluir seção',

  'selftest.section.back': 'Todas as seções',

  'selftest.section.next': 'Continuar com «{title}»',

  'selftest.section.done.title': 'Você completou «{title}»',

  'selftest.section.done.lead':
    'Agora já dá para ler este traço no seu resultado.',

  'selftest.section.done.left':
    'Você fez {done} de {total} seções. Quanto mais fizer, mais completo é o resultado.',

  'selftest.section.done.all':
    'Você fez as cinco seções: seu perfil está completo.',

  'selftest.hub.more.strong': 'Quanto mais seções você fizer, melhor.',

  'selftest.hub.more.body':
    'Cada seção soma um traço ao seu perfil e afina as áreas que sugerimos.',

  'selftest.hub.overall': '{done} de {total} seções completas',

  'selftest.hub.seePartial': 'Ver meu resultado parcial',

  'selftest.hub.list': 'Escolha uma seção',

  'selftest.hub.listHint':
    'Na ordem que quiser e no seu ritmo. Cada uma tem dez frases e leva cerca de {min} min.',

  'selftest.save.idle': 'Salva sozinho, neste dispositivo.',

  'selftest.save.saved': 'Salvo neste dispositivo.',

  'selftest.save.error':
    'Não consegui salvar neste navegador: suas respostas continuam aqui enquanto você não fechar a aba.',

  'selftest.redo.title': 'Refazer «{title}»?',

  'selftest.redo.body':
    'As {n} respostas desta seção são apagadas e o traço dela não aparece no seu resultado até você completá-la de novo. As outras seções não mudam.',

  'selftest.redo.confirm': 'Sim, refazer',

  'selftest.restart.title': 'Começar do zero?',

  'selftest.restart.body':
    'As {n} respostas e o resultado, de todas as seções, são apagados. Não fica cópia.',

  'selftest.restart.confirm': 'Sim, começar do zero',

  'selftest.result.partialTitle': 'Seu resultado parcial',

  'selftest.result.partialLead':
    'Sai das {done} de {total} seções que você completou: só os traços que deu para medir, sem inventar o resto. Quanto mais seções fizer, mais completo e mais justo fica.',

  'selftest.result.pending.title': 'Para completar seu perfil',

  'selftest.result.pending.hint':
    'Cada seção que falta soma um traço ao gráfico e afina as sugestões de áreas.',

  'selftest.result.pending.trait': 'Mede: {trait}',

  'selftest.chart.pending': 'Não completada',

  'selftest.chart.partialHint':
    'Os traços das seções que faltam ficam sem ponto: não são calculados até você completá-las.',

  'selftest.rubros.partialHint': 'Com mais seções elas se afinam.',

  'selftest.rubros.partialEmpty':
    'O que você respondeu ainda não basta para sugerir áreas. Complete outra seção e a lista se forma.',

  'selftest.badge.locked':
    'O badge é montado quando você completa as cinco seções.',

  'selftest.result.title': 'Seu resultado',

  'selftest.result.lead':
    'Cinco traços, cada um de 0 a 100 na escala do próprio teste. Nenhum é melhor que outro: cada ponto do meio ou dos extremos fica confortável para trabalhos diferentes.',

  'selftest.chart.card': 'Seu perfil em um gráfico',

  'selftest.chart.title': 'Seu perfil de relance',

  'selftest.chart.hint':
    'Quanto mais longe do centro, mais perto do extremo que o traço nomeia. Não há uma forma melhor que outra.',

  'selftest.chart.caption':
    'Seus cinco traços de 0 a 100 em um gráfico de radar. O mesmo conteúdo, em tabela.',

  'selftest.chart.trait': 'Traço',

  'selftest.chart.score': 'Pontuação de 0 a 100',

  'selftest.chart.reading': 'Leitura',

  'selftest.traits.card': 'Os cinco traços',

  'selftest.traits.highlight': 'Nota-se mais',

  'selftest.rubros.card': 'Áreas sugeridas',

  'selftest.rubros.title': 'Áreas que costumam combinar com este perfil',

  'selftest.rubros.hint':
    'São orientações de bom senso, não uma lista do que você pode ou não fazer. Toque uma para ver as ofertas.',

  'selftest.rubros.empty':
    'Seu perfil fica parejo e nenhuma área se destaca das outras. Olhe todas as ofertas e escolha pelo que mais te interessa.',

  'selftest.badge.card': 'Seu badge',

  'selftest.badge.hint':
    'Uma imagem com seu traço mais marcado, para guardar ou enviar. É montada no seu navegador: não é enviada a lugar nenhum e o JobIt não fica sabendo. O que mostra é visto por quem receber, então compartilhe se quiser.',

  'selftest.badge.alt':
    'Meu perfil de trabalho no JobIt. O que mais se nota em mim: {trait}, {percent} de 100. {phrase}.',

  'selftest.erase': 'Apagar minhas respostas',

  'selftest.erase.confirm': 'Sim, apagar',

  'selftest.erase.title': 'Apagar suas respostas?',

  'selftest.import.title': 'Importar um resultado',

  'selftest.import.hint':
    'Cole o resultado de outro teste ou envie um arquivo .txt, .md ou .json: precisa trazer os cinco traços com suas pontuações, por exemplo “Abertura: 72%”. É lido neste navegador e não é enviado para lugar nenhum.',

  'selftest.import.label': 'Resultado colado',

  'selftest.import.placeholder':
    'Extroversão: 70\nAmabilidade: 60\nResponsabilidade: 80\nEstabilidade: 50\nAbertura: 90',

  'selftest.import.file': 'Escolher arquivo',

  'selftest.import.button': 'Importar resultado',

  'selftest.import.error':
    'Não consegui ler esse resultado: os cinco traços precisam das suas pontuações (por exemplo “Abertura: 72”). Nada foi alterado.',

  'selftest.short.extroversion': 'Extroversão',

  'selftest.short.amabilidad': 'Amabilidade',

  'selftest.short.responsabilidad': 'Responsabilidade',

  'selftest.short.estabilidad': 'Estabilidade',

  'selftest.short.apertura': 'Abertura',

  'selftest.badge.test': 'Teste de autoconhecimento',

  'selftest.badge.top': 'O que mais se nota em mim',

  'selftest.badge.score': '{phrase} · {n} de 100',

  'selftest.badge.footer': 'Um guia para me conhecer melhor.',

  'selftest.badge.share':
    'Meu perfil de trabalho, do teste de autoconhecimento do JobIt.',

  'selftest.badge.shareTitle': 'Meu perfil de trabalho',

  'selftest.badge.shared': 'Pronto, abriu o menu de compartilhar.',

  'selftest.badge.copied': 'Imagem copiada. Cole onde quiser compartilhar.',

  'selftest.badge.downloaded':
    'Seu navegador não deixa compartilhar nem copiar: a imagem foi baixada.',

  'selftest.badge.failed': 'Não foi possível montar a imagem. Tente de novo.',

  'selftest.badge.downloadedNow': 'A imagem foi baixada no seu dispositivo.',

  'selftest.badge.shareButton': 'Compartilhar',

  'selftest.badge.download': 'Baixar PNG',

  'selftest.badge.cancelled': '',

  'selftest.itemOf': 'Frase {n} de {total}: {text}',

  'selftest.traitAria': '{trait}: {percent} de 100. {phrase}',

  'selftest.radarSummary': '{trait} {percent} de 100',

  'selftest.erase.body':
    'As {n} respostas e o resultado são apagados deste dispositivo e não podem ser recuperados: o JobIt não guarda uma cópia. Para ver de novo você tem que fazer o teste outra vez.',

  'rubro.ventas': 'Vendas e comercial',

  'rubro.atencionCliente': 'Atendimento ao cliente',

  'rubro.administracion': 'Administração e gestão',

  'rubro.oficios': 'Ofícios e construção',

  'rubro.produccion': 'Produção e indústria',

  'rubro.logistica': 'Logística e distribuição',

  'rubro.contabilidadFinanzas': 'Contabilidade e finanças',

  'rubro.tecnologia': 'Tecnologia',

  'rubro.datosAnalisis': 'Análise e pesquisa',

  'rubro.salud': 'Saúde',

  'rubro.ingenieria': 'Engenharia',

  'rubro.marketing': 'Marketing e publicidade',

  'rubro.rrhh': 'Recursos humanos',

  'rubro.educacion': 'Educação',

  'rubro.diseno': 'Design e criatividade',

  'rubro.otros': 'Outros',

  'language.español': 'Espanhol',

  'language.inglés': 'Inglês',

  'language.portugués': 'Português',

  'language.francés': 'Francês',

  'language.italiano': 'Italiano',

  'language.alemán': 'Alemão',

  'language.lenguaSenas': 'Língua de sinais uruguaia',
}
