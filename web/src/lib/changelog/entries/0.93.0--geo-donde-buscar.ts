import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Nueva guía: dónde buscar trabajo en Uruguay',
    en: 'New guide: where to look for work in Uruguay',
    pt: 'Novo guia: onde procurar trabalho no Uruguai',
  },
  summary: {
    es: 'Una página junta los portales para buscar trabajo en Uruguay: qué es cada uno, qué pide, cuáles son oficiales y por dónde empezar si es tu primer empleo. También dice cuántas ofertas de cada fuente hay en JobIt.',
    en: 'One page gathers the sites for finding work in Uruguay: what each one is, what it asks for, which are official and where to start if it is your first job. It also shows how many offers from each source are on JobIt.',
    pt: 'Uma página reúne os sites para procurar trabalho no Uruguai: o que é cada um, o que pede, quais são oficiais e por onde começar se for o seu primeiro emprego. Também mostra quantas vagas de cada fonte há no JobIt.',
  },
  notes: [
    {
      es: 'Las comparativas se corrigieron con lo que cada portal publica hoy, la guía de primer empleo suma los programas públicos y /publicar responde cuánto cuesta publicar una oferta en Uruguay.',
      en: 'The comparisons were corrected with what each site publishes today, the first job guide adds public programmes, and /publicar answers how much it costs to post a job in Uruguay.',
      pt: 'As comparações foram corrigidas com o que cada site publica hoje, o guia de primeiro emprego inclui os programas públicos e /publicar responde quanto custa publicar uma vaga no Uruguai.',
    },
    {
      es: 'Interno: los rastreadores de asistentes de IA (GPTBot, ClaudeBot, PerplexityBot y otros) usan el límite de lectura de los buscadores, y la portada en texto queda solo para quien no acepta HTML.',
      en: 'Internal: AI assistant crawlers (GPTBot, ClaudeBot, PerplexityBot and others) use the search engine read limit, and the plain-text home page is only for clients that do not accept HTML.',
      pt: 'Interno: os rastreadores de assistentes de IA (GPTBot, ClaudeBot, PerplexityBot e outros) usam o limite de leitura dos buscadores, e a página inicial em texto fica só para quem não aceita HTML.',
    },
  ],
  issues: [332],
  where: {
    view: 'all',
    check: {
      es: 'En el pie de la página, abrí «Dónde buscar trabajo».',
      en: 'In the page footer, open "Where to look for work".',
      pt: 'No rodapé da página, abra "Onde procurar trabalho".',
    },
  },
}
