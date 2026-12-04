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
}
