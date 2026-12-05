import { Check, FileText, Globe, Lock, Search, X } from 'lucide-react'
import { useId, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import {
  LINK_KIND_KEY,
  LINK_KIND_LABEL,
  usernameFromUrl,
} from '../../lib/links.ts'
import {
  type Proposal,
  type ReadError,
  applyProposal,
  isLinkedIn,
  proposalsFor,
  readLink,
  readSource,
} from '../../lib/linkRead.ts'
import { type Privacy, allows, locked } from '../../lib/privacy.ts'
import type { Profile } from '../../lib/profile.ts'
import type { Resume, ResumeLink } from '../../lib/resume.ts'
import { skillLabel } from '../../lib/skills.ts'
import { PanelChip, panelButtonClass } from './PanelControls.tsx'

interface LinkReaderProps {
  resume: Resume
  profile: Profile
  privacy: Privacy
  onChangeResume: (resume: Resume) => void
  onChangeProfile: (profile: Profile) => void
}

type Status =
  | { state: 'loading' }
  | { state: 'done' }
  | { state: 'error'; error: ReadError }

type Pending = Proposal & { from: string }

const ERROR_KEY: Record<ReadError, MessageKey> = {
  off: 'links.read.error.off',
  unreadable: 'links.read.error.unreadable',
  notfound: 'links.read.error.notfound',
  rate: 'links.read.error.rate',
  blocked: 'links.read.error.blocked',
  invalid: 'links.read.error.invalid',
  unreachable: 'links.read.error.unreachable',
  not_html: 'links.read.error.not_html',
  timeout: 'links.read.error.timeout',
  network: 'links.read.error.network',
}

const FIELD_KEY: Record<Proposal['kind'], MessageKey> = {
  name: 'links.read.field.name',
  role: 'links.read.field.role',
  place: 'links.read.field.place',
  link: 'links.read.field.link',
  skill: 'links.read.field.skill',
}

/**
 * Lo que dice `LinksField` al agregar, dicho después: cuáles de los links se
 * leen, el botón para leerlos y las propuestas, una por una. Nada se aplica sin
 * un clic en "Aceptar" y lo leído solo vive en esta pantalla: se va al cambiar
 * de sección y no se guarda en ningún lado.
 */
export function LinkReader({
  resume,
  profile,
  privacy,
  onChangeResume,
  onChangeProfile,
}: LinkReaderProps) {
  const t = useT()
  const live = useId()
  const [status, setStatus] = useState<Record<string, Status>>({})
  const [pending, setPending] = useState<Pending[]>([])

  const readable = resume.links.filter((link) => readSource(link) !== null)
  const shown = pending.filter((item) =>
    resume.links.some((link) => link.url === item.from),
  )
  const linkedin = resume.links.some((link) => isLinkedIn(link.kind))
  if (readable.length === 0 && !linkedin) return null

  const allowed = allows(privacy, 'links')

  const labelOf = (link: ResumeLink): string => {
    const key = LINK_KIND_KEY[link.kind]
    return key ? t(key) : LINK_KIND_LABEL[link.kind]
  }

  const setRead = (link: ResumeLink, on: boolean) =>
    onChangeResume({
      ...resume,
      links: resume.links.map((entry) =>
        entry.url !== link.url
          ? entry
          : on
            ? { ...entry, read: true }
            : { kind: entry.kind, url: entry.url },
      ),
    })

  const read = async (link: ResumeLink) => {
    setStatus((current) => ({ ...current, [link.url]: { state: 'loading' } }))
    const result = await readLink(link, privacy)
    if (!result.ok) {
      setStatus((current) => ({
        ...current,
        [link.url]: { state: 'error', error: result.error },
      }))
      return
    }
    const found = proposalsFor(
      result.found,
      result.source,
      link,
      resume,
      profile,
    )
    setPending((current) => [
      ...current.filter((item) => item.from !== link.url),
      ...found.map((proposal) => ({ ...proposal, from: link.url })),
    ])
    setStatus((current) => ({ ...current, [link.url]: { state: 'done' } }))
  }

  const settle = (id: string) =>
    setPending((current) => current.filter((item) => item.id !== id))

  const accept = (proposal: Pending) => {
    const next = applyProposal(proposal, resume, profile)
    if (next.resume !== resume) onChangeResume(next.resume)
    if (next.profile !== profile) onChangeProfile(next.profile)
    settle(proposal.id)
  }

  const show = (proposal: Proposal): { value: string; current: string } => {
    switch (proposal.kind) {
      case 'name':
        return { value: proposal.value, current: resume.name }
      case 'role':
        return { value: proposal.value, current: resume.role }
      case 'place':
        return {
          value: [proposal.department, proposal.city]
            .filter(Boolean)
            .join(' · '),
          current: [resume.department, resume.city].filter(Boolean).join(' · '),
        }
      case 'link':
        return {
          value: `${labelOf(proposal.link)} · ${
            usernameFromUrl(proposal.link.kind, proposal.link.url) ??
            proposal.link.url.replace(/^https?:\/\//, '')
          }`,
          current: '',
        }
      case 'skill':
        return { value: skillLabel(proposal.slug), current: '' }
    }
  }

  return (
    <div className="space-y-3">
      {readable.length > 0 ? (
        <div className="space-y-2.5 rounded-xl bg-onpanel-wash px-3 py-2.5">
          <p className="flex items-start gap-1.5 text-[0.6875rem] leading-relaxed text-onpanel/75">
            <Search aria-hidden className="mt-0.5 size-3 shrink-0 text-sky" />
            <span>{t('links.read.notice')}</span>
          </p>

          {!allowed ? (
            <p className="flex items-start gap-1.5 text-[0.6875rem] leading-relaxed text-onpanel/60">
              <Lock aria-hidden className="mt-0.5 size-3 shrink-0" />
              {locked(privacy) ? t('links.read.zdr') : t('links.read.off')}
            </p>
          ) : null}

          <ul className="space-y-1.5">
            {readable.map((link) => {
              const state = status[link.url]
              const user = usernameFromUrl(link.kind, link.url)
              return (
                <li
                  key={link.url}
                  className="flex flex-wrap items-center gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-onpanel">
                      {labelOf(link)} ·{' '}
                      {user ?? link.url.replace(/^https?:\/\//, '')}
                    </p>
                    <p className="text-[0.6875rem] text-onpanel-faint">
                      {readSource(link) === 'github'
                        ? t('links.read.via.github')
                        : t('links.read.via.site')}
                    </p>
                  </div>
                  <PanelChip
                    active={link.read === true}
                    disabled={!allowed}
                    onClick={() => setRead(link, link.read !== true)}
                  >
                    {t('links.read.toggle')}
                  </PanelChip>
                  {link.read === true && allowed ? (
                    <button
                      className={panelButtonClass}
                      disabled={state?.state === 'loading'}
                      type="button"
                      onClick={() => void read(link)}
                    >
                      <Globe aria-hidden className="size-3.5" />
                      {state?.state === 'loading'
                        ? t('links.read.reading')
                        : t('links.read.now')}
                    </button>
                  ) : null}
                  {state?.state === 'error' ? (
                    <p
                      className="w-full text-[0.6875rem] text-onpanel"
                      role="alert"
                    >
                      {t(ERROR_KEY[state.error])}
                    </p>
                  ) : null}
                  {state?.state === 'done' &&
                  !pending.some((item) => item.from === link.url) ? (
                    <p className="w-full text-[0.6875rem] text-onpanel-faint">
                      {t('links.read.nothing')}
                    </p>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      {linkedin ? (
        <div className="flex gap-2.5 rounded-xl bg-onpanel-wash px-3 py-2.5">
          <FileText aria-hidden className="mt-0.5 size-4 shrink-0 text-sky" />
          <p className="text-[0.6875rem] leading-relaxed text-onpanel/75">
            {t('links.read.linkedin')}{' '}
            <a
              className="underline underline-offset-2 hover:text-onpanel"
              href="#cv"
            >
              {t('links.read.linkedinGo')}
            </a>
          </p>
        </div>
      ) : null}

      <div aria-live="polite" id={live}>
        {shown.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
              {t('links.read.proposals')}
            </p>
            <p className="text-[0.6875rem] leading-relaxed text-onpanel-faint">
              {t('links.read.proposalsHint')}
            </p>
            <ul className="space-y-1.5">
              {shown.map((proposal) => {
                const { value, current } = show(proposal)
                return (
                  <li
                    key={proposal.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-onpanel-wash px-3 py-1.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.625rem] font-semibold tracking-wide text-onpanel-muted uppercase">
                        {t(FIELD_KEY[proposal.kind])}
                      </p>
                      <p className="text-xs break-words text-onpanel">
                        {value}
                      </p>
                      {current !== '' ? (
                        <p className="text-[0.6875rem] text-onpanel-faint">
                          {t('links.read.current', { value: current })}
                        </p>
                      ) : null}
                    </div>
                    <button
                      className={panelButtonClass}
                      type="button"
                      onClick={() => accept(proposal)}
                    >
                      <Check aria-hidden className="size-3.5" />
                      {t('links.read.accept')}
                    </button>
                    <button
                      className={panelButtonClass}
                      type="button"
                      onClick={() => settle(proposal.id)}
                    >
                      <X aria-hidden className="size-3.5" />
                      {t('links.read.discard')}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  )
}
