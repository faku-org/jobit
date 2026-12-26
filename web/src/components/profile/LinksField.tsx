import {
  BehanceIcon,
  DribbbleIcon,
  GitHubIcon,
  GitLabIcon,
  InstagramIcon,
  LinkedInIcon,
  MediumIcon,
  TikTokIcon,
  XBrandIcon,
  YouTubeIcon,
} from '../../lib/brandIcons.tsx'
import {
  ExternalLink,
  Globe,
  Link2,
  MessageSquare,
  Plus,
  X,
  type IconComponent,
} from '../../lib/icons.tsx'
import { type ClipboardEvent, type FormEvent, useId, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import {
  type LinkKind,
  LINK_KIND_KEY,
  LINK_KIND_LABEL,
  MAX_USERNAME_CHARS,
  detectNetwork,
  hasUsername,
  isBlockedLink,
  looksLikeLink,
  normalizeLinkUrl,
  urlFromUsername,
  usernameFromUrl,
  usernamePrefix,
} from '../../lib/links.ts'
import { readSource } from '../../lib/linkRead.ts'
import { MAX_LINKS, type ResumeLink } from '../../lib/resume.ts'
import {
  PanelChip,
  panelButtonClass,
  panelInputClass,
  panelRemoveClass,
} from './PanelControls.tsx'
import { SiteFavicon } from './SiteFavicon.tsx'

interface LinksFieldProps {
  value: ResumeLink[]
  onChange: (links: ResumeLink[]) => void
}

/** Las redes que se ven de entrada. El resto va detrás de "Más". */
const MAIN_KINDS: LinkKind[] = [
  'linkedin',
  'github',
  'behance',
  'instagram',
  'x',
  'portfolio',
]

const MORE_KINDS: LinkKind[] = [
  'gitlab',
  'dribbble',
  'youtube',
  'tiktok',
  'medium',
  'stackoverflow',
  'other',
]

/**
 * Ícono por red: las redes conocidas usan su marca real (de RuneIcons, en
 * `brandIcons.tsx`). Stack Overflow no tiene marca en el set, y "Portfolio o
 * web" / "Otro" usan un genérico; en la lista, los links propios muestran el
 * favicon de su sitio.
 */
const KIND_ICON: Record<LinkKind, IconComponent> = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  gitlab: GitLabIcon,
  behance: BehanceIcon,
  dribbble: DribbbleIcon,
  instagram: InstagramIcon,
  x: XBrandIcon,
  youtube: YouTubeIcon,
  tiktok: TikTokIcon,
  medium: MediumIcon,
  stackoverflow: MessageSquare,
  portfolio: Globe,
  other: Link2,
}

/**
 * Redes y web del perfil. Se elige la red y se escribe sólo el usuario (el
 * prefijo es fijo); o se pega el link completo y la red se detecta sola. Lo que
 * se guarda es la URL normalizada.
 */
export function LinksField({ value, onChange }: LinksFieldProps) {
  const [kind, setKind] = useState<LinkKind | null>(null)
  const [text, setText] = useState('')
  const [more, setMore] = useState(false)
  const [error, setError] = useState('')
  const [read, setRead] = useState(false)
  const full = value.length >= MAX_LINKS
  const t = useT()
  /** Marcas como LinkedIn quedan igual; "Otro" y "Portfolio o web" se traducen. */
  const labelOf = (kind: LinkKind): string => {
    const key = LINK_KIND_KEY[kind]
    return key ? t(key) : LINK_KIND_LABEL[kind]
  }

  /* Con usuario sólo cuando la red tiene perfil y lo escrito no parece un
   * link; si no, el campo es de URL completa. */
  const userKind: LinkKind | null =
    kind !== null && hasUsername(kind) && !looksLikeLink(text) ? kind : null
  const moreOpen = more || (kind !== null && MORE_KINDS.includes(kind))

  const choose = (option: LinkKind) => {
    setKind(option)
    setError('')
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text')
    const url = normalizeLinkUrl(pasted)
    if (url === '') return
    const found = detectNetwork(url)
    if (found === null) return
    /* Un link de una red conocida pasa a usuario (si se puede sacar) sin que la
     * persona tenga que tocar el prefijo. */
    event.preventDefault()
    setKind(found)
    setText(usernameFromUrl(found, url) ?? url)
    setError('')
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const raw = text.trim()
    let url: string | null
    let network: LinkKind | null

    if (userKind !== null) {
      url = urlFromUsername(userKind, raw)
      network = userKind
      if (url === null) {
        setError(t('links.error.username'))
        return
      }
    } else {
      const clean = normalizeLinkUrl(raw)
      if (clean === '') {
        setError(t('links.error.url'))
        return
      }
      url = clean
      /* Una URL de red conocida manda sobre la red elegida. */
      network = detectNetwork(clean) ?? kind
    }
    if (isBlockedLink(url)) {
      setError(t('links.blocked'))
      return
    }
    const added: ResumeLink = { kind: network ?? 'other', url }

    if (value.some((entry) => entry.url === url)) {
      setError(t('links.error.duplicate'))
      return
    }
    onChange([
      ...value,
      readSource(added) !== null && read ? { ...added, read: true } : added,
    ])
    setText('')
    setRead(false)
    setKind(null)
    setError('')
  }

  const prefix = userKind !== null ? usernamePrefix(userKind) : ''

  /* Lo que se agregaría con lo escrito hoy: de ahí sale si se puede leer. */
  const pending = (): ResumeLink | null => {
    const raw = text.trim()
    if (raw === '') return null
    if (userKind !== null) {
      const url = urlFromUsername(userKind, raw)
      return url === null ? null : { kind: userKind, url }
    }
    const clean = normalizeLinkUrl(raw)
    return clean === ''
      ? null
      : { kind: detectNetwork(clean) ?? kind ?? 'other', url: clean }
  }
  const candidate = pending()
  const readable =
    candidate !== null &&
    !isBlockedLink(candidate.url) &&
    readSource(candidate) !== null
  const linkedin = (candidate?.kind ?? kind) === 'linkedin'
  const readId = `links-read-${useId()}`

  return (
    <div className="space-y-3">
      {value.length > 0 ? (
        <ul className="space-y-1.5">
          {value.map((entry) => {
            const user = usernameFromUrl(entry.kind, entry.url)
            const KindIcon = KIND_ICON[entry.kind]
            const ownSite = entry.kind === 'portfolio' || entry.kind === 'other'
            return (
              <li
                key={entry.url}
                className="flex items-center gap-2 rounded-xl bg-onpanel-wash px-3 py-1"
              >
                {ownSite ? (
                  <SiteFavicon
                    className="size-4 shrink-0 text-onpanel-muted"
                    fallback={KindIcon}
                    url={entry.url}
                  />
                ) : (
                  <KindIcon
                    aria-hidden
                    className="size-4 shrink-0 text-onpanel-muted"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-onpanel">
                    {labelOf(entry.kind)}
                  </p>
                  <a
                    className="flex min-h-8 items-center gap-1 truncate text-xs text-onpanel underline underline-offset-2"
                    href={entry.url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span className="truncate">
                      {user ?? entry.url.replace(/^https?:\/\//, '')}
                    </span>
                    <ExternalLink aria-hidden className="size-3 shrink-0" />
                  </a>
                </div>
                <button
                  aria-label={t('links.remove', {
                    label: labelOf(entry.kind),
                    link: user ?? entry.url,
                  })}
                  className={panelRemoveClass}
                  type="button"
                  onClick={() =>
                    onChange(value.filter((item) => item.url !== entry.url))
                  }
                >
                  <X aria-hidden className="size-4" />
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}

      {full ? (
        <p className="text-caption text-onpanel-faint">
          {t('links.full', { max: MAX_LINKS })}
        </p>
      ) : (
        <form className="space-y-2" onSubmit={submit}>
          <div
            aria-label={t('links.network')}
            className="flex flex-wrap gap-1.5"
            role="group"
          >
            {MAIN_KINDS.map((option) => {
              const KindIcon = KIND_ICON[option]
              return (
                <PanelChip
                  key={option}
                  active={kind === option}
                  onClick={() => choose(option)}
                >
                  <KindIcon aria-hidden className="size-3.5 shrink-0" />
                  {labelOf(option)}
                </PanelChip>
              )
            })}
            <PanelChip active={moreOpen} onClick={() => setMore(!moreOpen)}>
              {t('links.more')}
            </PanelChip>
          </div>
          {moreOpen ? (
            <div
              aria-label={t('links.moreNetworks')}
              className="flex flex-wrap gap-1.5"
              role="group"
            >
              {MORE_KINDS.map((option) => {
                const KindIcon = KIND_ICON[option]
                return (
                  <PanelChip
                    key={option}
                    active={kind === option}
                    onClick={() => choose(option)}
                  >
                    <KindIcon aria-hidden className="size-3.5 shrink-0" />
                    {labelOf(option)}
                  </PanelChip>
                )
              })}
            </div>
          ) : null}
          <div className="flex gap-1.5">
            <div className="flex min-w-0 flex-1">
              {prefix !== '' ? (
                <span className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-l-lg border border-onpanel/20 bg-onpanel/5 px-3 text-xs text-onpanel-muted sm:min-h-9">
                  {prefix}
                </span>
              ) : null}
              <input
                aria-describedby={error ? 'link-error' : undefined}
                aria-invalid={error !== ''}
                aria-label={
                  userKind !== null ? t('links.user') : t('links.link')
                }
                autoCapitalize="none"
                autoComplete="off"
                className={`${panelInputClass} min-w-0 flex-1 ${prefix !== '' ? 'rounded-l-none border-l-0' : ''}`}
                inputMode={userKind !== null ? 'text' : 'url'}
                maxLength={userKind !== null ? MAX_USERNAME_CHARS + 1 : 200}
                placeholder={
                  userKind !== null
                    ? t('links.usernamePlaceholder')
                    : t('links.linkPlaceholder')
                }
                spellCheck={false}
                type="text"
                value={text}
                onChange={(event) => {
                  const next = event.target.value
                  setText(next)
                  setError('')
                  const found = detectNetwork(next)
                  if (found !== null) setKind(found)
                }}
                onPaste={handlePaste}
              />
            </div>
            <button className={panelButtonClass} type="submit">
              <Plus aria-hidden className="size-3.5" />
              {t('links.add')}
            </button>
          </div>
          {readable ? (
            <label
              className="flex min-h-11 cursor-pointer items-start gap-2.5 sm:min-h-0"
              htmlFor={readId}
            >
              <input
                checked={read}
                className="mt-0.5 size-4 shrink-0 accent-sky"
                id={readId}
                type="checkbox"
                onChange={(event) => setRead(event.target.checked)}
              />
              <span className="text-xs leading-relaxed text-onpanel/85">
                {t('links.read.optIn')}
                <span className="block text-caption text-onpanel-faint">
                  {candidate !== null && readSource(candidate) === 'github'
                    ? t('links.read.optIn.github')
                    : t('links.read.optIn.site')}
                </span>
              </span>
            </label>
          ) : null}
          {linkedin ? (
            <p className="text-caption leading-relaxed text-onpanel-faint">
              {t('links.read.linkedin')}
            </p>
          ) : null}
          {error ? (
            <p
              className="text-caption text-onpanel"
              id="link-error"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </form>
      )}
    </div>
  )
}
