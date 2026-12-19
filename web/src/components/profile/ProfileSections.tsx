import type { AccountSync } from '../../hooks/useAccountSync.ts'
import type { DeviceSync } from '../../hooks/useDeviceSync.ts'
import { useT } from '../../hooks/useLocale.ts'
import type { CustomFeed, FeedResult } from '../../lib/feed.ts'
import type { Privacy } from '../../lib/privacy.ts'
import type { SourceSettings } from '../../lib/sources/types.ts'
import type { Profile } from '../../lib/profile.ts'
import type { Resume, ResumeFound } from '../../lib/resume.ts'
import type { SessionUser } from '../../lib/session.ts'
import type { Usage } from '../../lib/stats.ts'
import type { Facet, Meta, Preferences } from '../../lib/types.ts'
import { AccountSection } from '../account/AccountSection.tsx'
import { DeviceSyncSection } from '../account/DeviceSyncSection.tsx'
import { McpSection } from '../account/McpSection.tsx'
import { BuscoJobsCopy } from './BuscoJobsCopy.tsx'
import { PROFILE_SECTIONS, type ProfileSectionId } from './profile-sections.ts'
import { AiKeysBlock } from '../settings/AiKeysBlock.tsx'
import { ConfigPanel } from '../settings/ConfigPanel.tsx'
import { PreferencesPanel, SourcesPanel } from './Preferences.tsx'
import {
  CvBlock,
  PrivacyBlock,
  ProfileBasics,
  TestEntry,
} from './ProfileBlocks.tsx'

export interface ProfileProps {
  meta: Meta | null
  categories: Facet[]
  departments: Facet[]
  preferences: Preferences
  sources: string[]
  feeds: CustomFeed[]
  feedResults: FeedResult[]
  feedsLoading: boolean
  apiSources: SourceSettings[]
  apiResults: FeedResult[]
  apiLoading: boolean
  profile: Profile
  /** Qué puede salir del navegador; la decide `lib/privacy.ts`. */
  privacy: Privacy
  usage: Usage
  /** Lo que la zona de borrado se llevaría, para decirlo antes de hacerlo. */
  counts: { saved: number; applications: number; dismissed: number }
  /** La sesión y el sync se resuelven arriba, en App, así la cuenta y los datos
   * miran el mismo estado. */
  session: {
    user: SessionUser | null
    ready: boolean
    setUser: (user: SessionUser | null) => void
  }
  sync: AccountSync
  /** Vincular dispositivos sin cuenta: otro mecanismo, con su propio estado. */
  deviceSync: DeviceSync
  resume: Resume
  onChangePreferences: (preferences: Preferences) => void
  onChangeSources: (sources: string[]) => void
  onChangeFeeds: (feeds: CustomFeed[]) => void
  onChangeApiSources: (sources: SourceSettings[]) => void
  onChangeProfile: (profile: Profile) => void
  onChangePrivacy: (privacy: Privacy) => void
  onChangeResume: (resume: Resume) => void
  onEraseEverything: () => void
  onImportCv: (
    profile: Profile,
    preferences: Preferences,
    found: ResumeFound,
  ) => void
  /** Lleva al tablero con el puesto y la jornada del perfil como filtros. */
  onSearchBoard: () => void
  onOpenTest: () => void
  onPrefetchTest: () => void
  /** Vuelve a mostrar el recorrido inicial sin borrar datos. */
  onReplayOnboarding: () => void
}

/** Qué parte del bloque de CV muestra cada tarjeta. */
const CV_PARTS = {
  cv: 'importar',
  'cv-datos': 'datos',
  'cv-redes': 'redes',
  'cv-puesto': 'puesto',
  'cv-extra': 'extra',
} as const

/** Una tarjeta del perfil: el título y la ayuda salen del diccionario. */
export function ProfileSection({
  section,
  ...props
}: ProfileProps & { section: ProfileSectionId }) {
  const t = useT()
  const entry = PROFILE_SECTIONS.find((candidate) => candidate.id === section)
  const title = entry ? t(entry.title) : section
  const hint = entry?.hint ? t(entry.hint) : undefined

  switch (section) {
    case 'perfil':
      return (
        <ConfigPanel hint={hint} id="perfil" title={title}>
          <ProfileBasics
            profile={props.profile}
            resume={props.resume}
            onChange={props.onChangeProfile}
          />
        </ConfigPanel>
      )
    case 'cv':
    case 'cv-datos':
    case 'cv-redes':
    case 'cv-puesto':
    case 'cv-extra':
      return (
        <ConfigPanel hint={hint} id={section} title={title}>
          <CvBlock
            categories={props.categories}
            part={CV_PARTS[section]}
            preferences={props.preferences}
            profile={props.profile}
            privacy={props.privacy}
            resume={props.resume}
            onChangePreferences={props.onChangePreferences}
            onChangeProfile={props.onChangeProfile}
            onChangeResume={props.onChangeResume}
            onImportCv={props.onImportCv}
            onSearchBoard={props.onSearchBoard}
          />
        </ConfigPanel>
      )
    case 'cv-buscojobs':
      return (
        <ConfigPanel hint={hint} id="cv-buscojobs" title={title}>
          <BuscoJobsCopy
            profile={props.profile}
            resume={props.resume}
            onChangeResume={props.onChangeResume}
          />
        </ConfigPanel>
      )
    case 'busqueda':
      return (
        <ConfigPanel hint={hint} id="busqueda" title={title}>
          <PreferencesPanel
            categories={props.categories}
            departments={props.departments}
            meta={props.meta}
            preferences={props.preferences}
            profile={props.profile}
            resume={props.resume}
            onChange={props.onChangePreferences}
          />
        </ConfigPanel>
      )
    case 'fuentes':
      return (
        <ConfigPanel hint={hint} id="fuentes" title={title}>
          <SourcesPanel
            apiLoading={props.apiLoading}
            apiResults={props.apiResults}
            apiSources={props.apiSources}
            feedResults={props.feedResults}
            feeds={props.feeds}
            feedsLoading={props.feedsLoading}
            meta={props.meta}
            sources={props.sources}
            onChangeApiSources={props.onChangeApiSources}
            onChangeFeeds={props.onChangeFeeds}
            onChangeSources={props.onChangeSources}
          />
        </ConfigPanel>
      )
    case 'autoconocimiento':
      return (
        <ConfigPanel hint={hint} id="autoconocimiento" title={title}>
          <TestEntry
            onOpenTest={props.onOpenTest}
            onPrefetchTest={props.onPrefetchTest}
          />
        </ConfigPanel>
      )
    case 'cuenta':
      return (
        <ConfigPanel hint={hint} id="cuenta" title={title}>
          <AccountSection
            ready={props.session.ready}
            sync={props.sync}
            user={props.session.user}
            onUser={props.session.setUser}
          />
        </ConfigPanel>
      )
    case 'dispositivos':
      return (
        <ConfigPanel hint={hint} id="dispositivos" title={title}>
          <DeviceSyncSection privacy={props.privacy} sync={props.deviceSync} />
        </ConfigPanel>
      )
    case 'agentes':
      return (
        <ConfigPanel hint={hint} id="agentes" title={title}>
          <McpSection />
        </ConfigPanel>
      )
    case 'privacidad':
      return (
        <ConfigPanel hint={hint} id="privacidad" title={title}>
          <PrivacyBlock
            counts={props.counts}
            privacy={props.privacy}
            profile={props.profile}
            usage={props.usage}
            onChangePrivacy={props.onChangePrivacy}
            onEraseEverything={props.onEraseEverything}
            onReplayOnboarding={props.onReplayOnboarding}
          />
        </ConfigPanel>
      )
    case 'ia':
      return (
        <ConfigPanel hint={hint} id="ia" title={title}>
          <AiKeysBlock />
        </ConfigPanel>
      )
  }
}
