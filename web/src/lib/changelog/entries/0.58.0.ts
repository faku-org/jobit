import type { ChangelogEntry } from '../changelog.ts'

/** v0.58.0 · Perfil: redes en el onboarding, importar el test y rubros detectados */
export const entry: ChangelogEntry = {
  version: '0.58.0',
  audience: 'public',
  date: '2026-12-09',
  title: {
    es: 'Tu perfil se arma con menos tipeo',
    en: 'Your profile builds itself with less typing',
    pt: 'Seu perfil se monta com menos digitação',
  },
  summary: {
    es: 'El paso de perfil del onboarding ahora incluye tus redes. El test de autoconocimiento acepta importar un resultado ya hecho (pegar o subir un archivo) y suma rubros sugeridos. En Preferencias, los rubros y departamentos de tu experiencia aparecen primero, preseleccionados como sugerencia en el onboarding. Las redes se reconocen por dominio, con su ícono, y al guardar quedan sin www ni parámetros de seguimiento (#124).',
    en: 'The onboarding profile step now includes your social links. The self-knowledge test can import an existing result (paste or upload a file) and adds suggested categories. In Preferences, categories and departments from your experience come first, preselected as a suggestion in onboarding. Social links are detected by domain, with their icon, and saved without www or tracking parameters (#124).',
    pt: 'A etapa de perfil do cadastro agora inclui suas redes. O teste de autoconhecimento aceita importar um resultado já feito (colar ou enviar um arquivo) e soma categorias sugeridas. Em Preferências, as categorias e departamentos da sua experiência aparecem primeiro, pré-selecionados como sugestão no cadastro. As redes são reconhecidas pelo domínio, com seu ícone, e salvas sem www nem parâmetros de rastreamento (#124).',
  },
  notes: [
    {
      es: 'Incluye parte de #122 (redes en el paso de perfil), #123 (importación genérica de un resultado externo, sin formato de un proveedor en particular), #124/#126 (detección y orden por experiencia también en Preferencias), #131 (copy de Fuentes corregido y fila informativa de búsqueda semántica en Privacidad) y el texto de BuscoJobs en el import de CV de #76, que sigue dependiendo de verificar la exportación desde una cuenta.',
      en: 'Includes part of #122 (social links in the profile step), #123 (generic import of an external result, no single-provider format), #124/#126 (detection and ordering by experience in Preferences too), #131 (fixed Sources copy and an informational semantic-search row in Privacy) and the BuscoJobs wording in the CV import from #76, which still depends on verifying the export from an account.',
      pt: 'Inclui parte de #122 (redes na etapa de perfil), #123 (importação genérica de um resultado externo, sem formato de um provedor específico), #124/#126 (detecção e ordenação por experiência também em Preferências), #131 (texto de Fontes corrigido e linha informativa de busca semântica em Privacidade) e o texto sobre BuscoJobs na importação de CV de #76, que ainda depende de verificar a exportação a partir de uma conta.',
    },
  ],
  issues: [122, 123, 124, 126, 131, 76],
  where: {
    view: 'settings',
    check: {
      es: 'En el onboarding, el paso de perfil muestra Datos → Web y redes. En Configuración → Datos, el test acepta importar un resultado pegado, y Preferencias pone primero lo detectado de tu experiencia. En Privacidad, la búsqueda semántica figura como fila informativa sin interruptor.',
      en: 'In onboarding, the profile step shows Data → Web & social. In Settings → Data, the test accepts importing a pasted result, and Preferences puts your detected experience first. In Privacy, semantic search appears as an informational row with no switch.',
      pt: 'No cadastro, a etapa de perfil mostra Dados → Web e redes. Em Configurações → Dados, o teste aceita importar um resultado colado, e Preferências coloca sua experiência detectada primeiro. Em Privacidade, a busca semântica aparece como linha informativa sem interruptor.',
    },
  },
}
