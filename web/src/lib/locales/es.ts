/**
 * El diccionario de origen: toda clave existe acá primero, y los demás idiomas
 * se tipan contra este. Las claves van por zona (`island.*`, `settings.*`) y los
 * huecos se escriben `{nombre}`.
 *
 * Por ahora cubre la isla, su menú y Preferencias. El resto de la interfaz
 * sigue con el texto en el componente y se va pasando acá por zonas (ver
 * `docs/i18n.md`).
 */
export const es = {
  'island.tagline': 'Ofertas de trabajo en Uruguay',
  'island.news': 'Novedades',
  'island.help': 'Ayuda',
  'island.preferences': 'Preferencias',

  'menu.theme': 'Tema',
  'menu.language': 'Idioma',
  'menu.settings': 'Configuración',
  'menu.settingsHint': 'Escala, accesibilidad y más',
  'menu.soon': 'pronto',

  'theme.light': 'Claro',
  'theme.dark': 'Oscuro',
  'theme.system': 'Sistema',

  'settings.title': 'Configuración',
  'settings.tab.profile': 'Perfil',
  'settings.subsections': 'Secciones del perfil',
  'settings.profile.basics': 'Perfil',
  'settings.profile.cv': 'CV',
  'settings.profile.cvData': 'Datos',
  'settings.profile.cvRole': 'Puesto',
  'settings.profile.cvExtra': 'Extras',
  'settings.profile.search': 'Búsqueda',
  'settings.profile.sources': 'Fuentes',
  'settings.profile.test': 'Autoconocimiento',
  'settings.profile.account': 'Cuenta',
  'settings.profile.agents': 'Agentes',
  'settings.profile.privacy': 'Privacidad',
  'settings.privacyNote':
    'Nada de lo que escribís acá sale de tu navegador, salvo que prendas la sincronización de tu cuenta.',
  'settings.lead': 'Tu perfil, cómo buscás y cómo se ve la app.',
  'settings.sections': 'Secciones de Configuración',
  'settings.tab.appearance': 'Apariencia',
  'settings.tab.language': 'Idioma',
  'settings.tab.accessibility': 'Accesibilidad',
  'settings.profile.title': 'Perfil y configuración',
  'settings.profile.hint':
    'Tu perfil, tu CV, qué buscás, las fuentes, tu cuenta y la privacidad.',
  'settings.language.hint':
    'El idioma de la interfaz. Las ofertas se muestran en el idioma en que se publicaron.',
  'settings.language.group': 'Interfaz',
  'settings.theme.title': 'Tema',
  'settings.theme.hint': 'Claro u oscuro, o el que use tu dispositivo.',
  'settings.theme.group': 'Aspecto',
  'settings.scale.title': 'Escala',
  'settings.scale.hint':
    'Agranda o achica el texto y todo lo que se mide con él: botones, tarjetas y espacios.',
  'settings.scale.group': 'Tamaño',
  'settings.a11y.hint':
    'Suman a lo que ya pide tu sistema operativo: nunca lo quitan.',
  'settings.a11y.motion': 'Reducir movimiento',
  'settings.a11y.motionHint':
    'Sin animaciones ni transiciones: lo que cambia aparece de una.',
  'settings.a11y.contrast': 'Alto contraste',
  'settings.a11y.contrastHint':
    'Texto, bordes y enlaces más marcados, en el tema claro y en el oscuro.',
  'settings.a11y.links': 'Subrayar enlaces',
  'settings.a11y.linksHint':
    'Todos los enlaces van subrayados, no solo los de un párrafo.',

  'questions.title': 'Preguntas de la empresa',
  'questions.lead':
    'Mirálas antes de postularte. Buscar ofertas y abrir el aviso original no piden cuenta.',
  'questions.required': 'Obligatoria',
  'questions.yesNo': 'Sí o no',
  'questions.choice': 'Elegir una opción',
  'questions.text': 'Respuesta corta',
  'questions.needYes': 'Piden que la respuesta sea "Sí".',
  'questions.needNo': 'Piden que la respuesta sea "No".',
  'questions.needOne': 'Piden una de estas: {list}.',
  'questions.account':
    'Para postularte desde acá necesitás una cuenta. Para ir al aviso original, no.',

  'apply.title': 'Postularte',
  'apply.yes': 'Sí',
  'apply.no': 'No',
  'apply.message': 'Mensaje para la empresa (opcional)',
  'apply.messageHint':
    'Hasta {max} caracteres. Se guarda cifrado y se borra 30 días después de que cierre la oferta, o antes si la empresa te descarta.',
  'apply.send': 'Enviar postulación',
  'apply.sending': 'Enviando…',
  'apply.unmet':
    'Con esa respuesta la empresa puede descartar tu postulación. Igual podés enviarla.',
  'apply.missing': 'Respondé las obligatorias para poder enviar.',
  'apply.sent': 'Postulación enviada.',
  'apply.mine': 'Ver mis postulaciones',
  'apply.login':
    'Entrá o creá tu cuenta desde Configuración para postularte con estas preguntas.',
  'apply.settings': 'Ir a Configuración',

  'applications.title': 'Mis postulaciones',
  'applications.lead':
    'Las que mandaste desde JobIt con preguntas. Lo que escribiste está cifrado en el servidor y se borra solo.',
  'applications.empty':
    'Todavía no te postulaste a ninguna oferta con preguntas.',
  'applications.loading': 'Cargando…',
  'applications.error': 'No se pudieron cargar tus postulaciones.',
  'applications.login': 'Entrá a tu cuenta para ver tus postulaciones.',
  'applications.sentOn': 'Enviada el {day}',
  'applications.open':
    'Se conserva mientras la oferta esté abierta y 30 días después de que cierre.',
  'applications.until': 'Se borra después del {day}.',
  'applications.kept': 'Conversación guardada por las dos partes.',
  'applications.withdraw': 'Retirar',
  'applications.withdrawSure': 'Confirmar: se borra del servidor',
  'applications.notices': 'Avisos',
  'applications.discarded':
    'La empresa descartó tu postulación a "{title}". Se borró del servidor.',
  'applications.dismiss': 'Entendido',
  'applications.link': 'Mis postulaciones con preguntas',
} as const

export type MessageKey = keyof typeof es
export type Messages = Record<MessageKey, string>
