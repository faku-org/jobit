import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { en } from './locales/en.ts'
import { type MessageKey, es } from './locales/es.ts'
import { pt } from './locales/pt.ts'
import {
  LOCALES,
  htmlLang,
  isLocale,
  isSelectable,
  missingKeys,
  translate,
} from './i18n.ts'

describe('translate', () => {
  test('cada idioma da su texto', () => {
    expect(translate('es', 'island.help')).toBe('Ayuda')
    expect(translate('en', 'island.help')).toBe('Help')
    expect(translate('pt', 'island.help')).toBe('Ajuda')
  })

  test('llena los huecos y deja a la vista los que no vinieron', () => {
    expect(translate('es', 'menu.beta', { x: 1 })).toBe('Beta')
    expect(translate('en', 'card.chip.filter', { x: 1 })).toBe(
      'See offers like this',
    )
    expect(translate('es', 'filters.reviewDiscarded', { n: 4 })).toBe(
      'Ver las que descartaste (4)',
    )
    expect(translate('pt', 'filters.reviewDiscarded', { n: 4 })).toBe(
      'Ver as que você descartou (4)',
    )
  })
})

/**
 * Las zonas que ya pasaron por el diccionario. La prueba de abajo falla si una
 * de ellas suma una clave y alguno de los tres idiomas se olvida de ella, y la
 * de componentes si vuelve a aparecer texto a mano en su archivo. Al migrar una
 * zona nueva, se suma acá y en `docs/i18n.md`.
 */
const ZONES = [
  'tabs.',
  'map.',
  'filters.',
  'search.',
  'board.',
  'states.',
  'card.',
  'tracking.',
  'confirm.',
  'status.',
  'share.',
  'dates.',
  'salary.',
  'reason.',
  'offer.',
  'fit.',
  'business.',
  'tips.',
  'message.',
  'perk.',
  'svc.',
  'help.',
  'page.',
  'account.',
  'panel.',
  'admin.',
  'profile.',
  'buscojobs.',
  'employer.',
  'followup.',
  'onboarding.ether.',
  'onboarding.map.',
]

const inZones = (key: MessageKey): boolean =>
  ZONES.some((zone) => key.startsWith(zone))

const holes = (text: string): string[] =>
  [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? '').sort()

describe('cobertura', () => {
  test('los diccionarios cubren todo lo que ya pasó por es.ts', () => {
    for (const { code } of LOCALES) expect(missingKeys(code)).toEqual([])
  })

  test('las zonas migradas están completas en inglés y en portugués', () => {
    for (const code of ['en', 'pt'] as const) {
      const missing = missingKeys(code).filter(inZones)
      expect({ code, missing }).toEqual({ code, missing: [] })
    }
  })

  test('una traducción no pierde los huecos del español', () => {
    for (const [code, dictionary] of [
      ['en', en],
      ['pt', pt],
    ] as const) {
      for (const key of Object.keys(es) as MessageKey[]) {
        const text = dictionary[key]
        if (text === undefined) continue
        expect({ code, key, holes: holes(text) }).toEqual({
          code,
          key,
          holes: holes(es[key]),
        })
      }
    }
  })
})

describe('qué se puede elegir', () => {
  test('los tres idiomas se eligen; inglés y portugués avisan que son beta', () => {
    expect(isSelectable('es', false)).toBe(true)
    expect(isSelectable('en', false)).toBe(true)
    expect(isSelectable('pt', false)).toBe(true)
    expect(
      LOCALES.filter((entry) => entry.beta).map((entry) => entry.code),
    ).toEqual(['en', 'pt'])
  })

  test('isLocale y htmlLang', () => {
    expect(isLocale('pt')).toBe(true)
    expect(isLocale('fr')).toBe(false)
    expect(htmlLang('es')).toBe('es-UY')
    expect(htmlLang('pt')).toBe('pt-BR')
  })
})

/**
 * Los componentes que ya pasaron por el diccionario. La prueba es deliberadamente
 * tonta: mira línea por línea y no entiende JSX, así que solo señala texto con
 * forma de frase (empieza en mayúscula, tiene espacios y no lleva nada de
 * código) y los atributos que el lector de pantalla lee en voz alta. Lo que es
 * marca —"JobIt"— no se traduce y va en la lista de siempre.
 */
const MIGRATED = [
  'components/business/BusinessMarket.tsx',
  'components/business/BusinessPage.tsx',
  'components/business/Indicators.tsx',
  'components/command/CommandPalette.tsx',
  'components/command/EtherChat.tsx',
  'components/board/CategoryChips.tsx',
  'components/board/DynamicIsland.tsx',
  'components/board/FilterBar.tsx',
  'components/board/PreferencesMenu.tsx',
  'components/board/RubroPrep.tsx',
  'components/board/RubroResources.tsx',
  'components/board/SavedTabs.tsx',
  'components/board/SearchField.tsx',
  'components/board/States.tsx',
  'components/board/Tracking.tsx',
  'components/board/ViewTabs.tsx',
  'components/employer/EmployerModal.tsx',
  'components/followup/ConfirmDelete.tsx',
  'components/followup/InterviewsArea.tsx',
  'components/followup/NotesArea.tsx',
  'components/profile/BuscoJobsCopy.tsx',
  'components/profile/CustomSources.tsx',
  'components/profile/PhotoField.tsx',
  'components/profile/onboarding/EtherGuide.tsx',
  'components/profile/onboarding/StepMap.tsx',
  'components/ether/EtherCompanion.tsx',
  'components/job/ApplyFooter.tsx',
  'components/job/ApplyMessage.tsx',
  'components/job/CommuteBlock.tsx',
  'components/job/ComposeForm.tsx',
  'components/job/JobCard.tsx',
  'components/job/JobChips.tsx',
  'components/job/JobComposePage.tsx',
  'components/job/JobDescription.tsx',
  'components/job/JobFit.tsx',
  'components/job/JobList.tsx',
  'components/job/JobModal.tsx',
  'components/job/JobOfferPage.tsx',
  'components/job/MessagePreview.tsx',
  'components/job/PracticeDialog.tsx',
  'components/job/PrepTips.tsx',
  'components/job/SendBar.tsx',
  'components/job/WorkedBadge.tsx',
  'components/service/FeaturedBadge.tsx',
  'components/service/MyServices.tsx',
  'components/service/Rating.tsx',
  'components/service/Reviews.tsx',
  'components/service/ServiceCard.tsx',
  'components/service/ServiceEmbed.tsx',
  'components/service/ServiceFilters.tsx',
  'components/service/ServiceForm.tsx',
  'components/service/ServiceModal.tsx',
  'components/service/Services.tsx',
  'components/service/SupportLink.tsx',
  'components/help/HelpPage.tsx',
  'components/page/PageHeader.tsx',
  'components/account/AccountDialog.tsx',
  'components/account/AccountSection.tsx',
  'components/account/TotpQr.tsx',
  'components/service/AccountPanel.tsx',
  'components/ui/Select.tsx',
  'components/ui/ShareMenu.tsx',
  'components/test/Badge.tsx',
  'components/test/Radar.tsx',
  'components/test/SelfTest.tsx',
  'components/ui/Tabs.tsx',
  'admin/Admin.tsx',
  'admin/Companies.tsx',
  'admin/CompanyForm.tsx',
  'admin/CompanyRow.tsx',
  'admin/Login.tsx',
  'admin/OfferForm.tsx',
  'admin/OfferRow.tsx',
  'admin/Offers.tsx',
  'admin/SearchConsole.tsx',
  'admin/ServiceRow.tsx',
  'admin/Services.tsx',
  'admin/Usage.tsx',
  'empresas/CompanyEmails.tsx',
  'empresas/Dashboard.tsx',
  'empresas/DescriptionField.tsx',
  'empresas/Login.tsx',
  'empresas/Members.tsx',
  'empresas/Metrics.tsx',
  'empresas/OfferForm.tsx',
  'empresas/Offers.tsx',
  'empresas/Panel.tsx',
  'empresas/PhoneField.tsx',
  'empresas/TotpQr.tsx',
  'empresas/settings/Identity.tsx',
  'empresas/settings/Image.tsx',
  'empresas/settings/Privacy.tsx',
  'empresas/settings/Security.tsx',
  'empresas/settings/Settings.tsx',
  'empresas/settings/Socials.tsx',
  'empresas/settings/shared.tsx',
]

const BRAND = new Set(['JobIt'])

/** Los atributos que se leen o se ven: si traen texto, va por el diccionario. */
const ATTRIBUTE =
  /(?:aria-label|placeholder|title|label|alt)="([^"{]*[A-Za-zÁÉÍÓÚáéíóúÑñ]{3,}[^"]*)"/

/** Texto entre etiquetas en la misma línea: `<p>Hola</p>`. */
const INLINE = />([^<>{}]+)</

/** Nada de código: ni etiquetas, ni expresiones, ni signos de JS. */
const CODE = /[<>{}()=;:|&*/$#@`\\'"[\]-]/

/** Lo que encuentra suelto en un componente, con la línea. */
function looseText(source: string): string[] {
  const found: string[] = []
  let comment = false

  const lines = source.split(/\r?\n/)
  for (const [index, raw] of lines.entries()) {
    const line = raw.trim()
    if (comment) {
      if (line.includes('*/')) comment = false
      continue
    }
    if (line.startsWith('/*') || line.startsWith('{/*')) {
      if (!line.includes('*/')) comment = true
      continue
    }
    if (line.startsWith('//') || line.startsWith('*')) continue

    const at = index + 1
    const attribute = ATTRIBUTE.exec(line)?.[1]?.trim()
    if (attribute && !BRAND.has(attribute)) found.push(`${at}: ${attribute}`)

    if (line.includes('=>')) continue
    for (const match of line.matchAll(new RegExp(INLINE, 'g'))) {
      const text = (match[1] ?? '').trim()
      if (text === '' || BRAND.has(text)) continue
      if (!/^[A-ZÁÉÍÓÚÑ¿¡]/.test(text)) continue
      if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]{3,}/.test(text)) continue
      found.push(`${at}: ${text}`)
    }

    /** La prosa partida en varias líneas: cada renglón es una frase suelta. */
    if (
      /^[A-ZÁÉÍÓÚÑ¿¡]/.test(line) &&
      line.includes(' ') &&
      !line.endsWith(',') &&
      !CODE.test(line) &&
      !/\.\.\./.test(line)
    )
      found.push(`${at}: ${line}`)
  }

  return found
}

describe('componentes migrados', () => {
  test('no vuelve texto escrito a mano', () => {
    const root = join(import.meta.dir, '..')
    const leftovers: Record<string, string[]> = {}
    for (const file of MIGRATED) {
      const found = looseText(readFileSync(join(root, file), 'utf8'))
      if (found.length > 0) leftovers[file] = found
    }
    expect(leftovers).toEqual({})
  })
})
