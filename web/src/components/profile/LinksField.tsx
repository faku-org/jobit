import { ExternalLink, Plus, X } from 'lucide-react'
import { type ClipboardEvent, type FormEvent, useState } from 'react'
import {
  type LinkKind,
  MAX_USERNAME_CHARS,
  detectNetwork,
  hasUsername,
  looksLikeLink,
  normalizeLinkUrl,
  urlFromUsername,
  usernameFromUrl,
  usernamePrefix,
} from '../../lib/links.ts'
import {
  LINK_KIND_LABEL,
  MAX_LINKS,
  type ResumeLink,
} from '../../lib/resume.ts'
import {
  PanelChip,
  panelButtonClass,
  panelInputClass,
  panelRemoveClass,
} from './PanelControls.tsx'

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
 * Redes y web del perfil. Se elige la red y se escribe sólo el usuario (el
 * prefijo es fijo); o se pega el link completo y la red se detecta sola. Lo que
 * se guarda es la URL normalizada.
 */
export function LinksField({ value, onChange }: LinksFieldProps) {
  const [kind, setKind] = useState<LinkKind | null>(null)
  const [text, setText] = useState('')
  const [more, setMore] = useState(false)
  const [error, setError] = useState('')
  const full = value.length >= MAX_LINKS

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
        setError(
          'Ese usuario no es válido. Usá letras, números, punto, guion o guion bajo.',
        )
        return
      }
    } else {
      const clean = normalizeLinkUrl(raw)
      if (clean === '') {
        setError(
          'Ese link no parece una dirección web. Ejemplo: github.com/tu-usuario',
        )
        return
      }
      url = clean
      /* Una URL de red conocida manda sobre la red elegida. */
      network = detectNetwork(clean) ?? kind
    }

    if (value.some((entry) => entry.url === url)) {
      setError('Ese link ya está cargado.')
      return
    }
    onChange([...value, { kind: network ?? 'other', url }])
    setText('')
    setKind(null)
    setError('')
  }

  const prefix = userKind !== null ? usernamePrefix(userKind) : ''

  return (
    <div className="space-y-3">
      {value.length > 0 ? (
        <ul className="space-y-1.5">
          {value.map((entry) => {
            const user = usernameFromUrl(entry.kind, entry.url)
            return (
              <li
                key={entry.url}
                className="flex items-center gap-2 rounded-xl bg-onpanel-wash px-3 py-1"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[0.625rem] font-semibold tracking-wide text-onpanel-muted uppercase">
                    {LINK_KIND_LABEL[entry.kind]}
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
                  aria-label={`Quitar ${LINK_KIND_LABEL[entry.kind]} ${user ?? entry.url}`}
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
        <p className="text-[0.6875rem] text-onpanel-faint">
          Ya cargaste {MAX_LINKS} links, que es el máximo.
        </p>
      ) : (
        <form className="space-y-2" onSubmit={submit}>
          <div aria-label="Red" className="flex flex-wrap gap-1.5" role="group">
            {MAIN_KINDS.map((option) => (
              <PanelChip
                key={option}
                active={kind === option}
                onClick={() => choose(option)}
              >
                {LINK_KIND_LABEL[option]}
              </PanelChip>
            ))}
            <PanelChip active={moreOpen} onClick={() => setMore(!moreOpen)}>
              Más
            </PanelChip>
          </div>
          {moreOpen ? (
            <div
              aria-label="Más redes"
              className="flex flex-wrap gap-1.5"
              role="group"
            >
              {MORE_KINDS.map((option) => (
                <PanelChip
                  key={option}
                  active={kind === option}
                  onClick={() => choose(option)}
                >
                  {LINK_KIND_LABEL[option]}
                </PanelChip>
              ))}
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
                aria-label={userKind !== null ? 'Usuario' : 'Link'}
                autoCapitalize="none"
                autoComplete="off"
                className={`${panelInputClass} min-w-0 flex-1 ${prefix !== '' ? 'rounded-l-none border-l-0' : ''}`}
                inputMode={userKind !== null ? 'text' : 'url'}
                maxLength={userKind !== null ? MAX_USERNAME_CHARS + 1 : 200}
                placeholder={
                  userKind !== null ? 'tu-usuario' : 'Pegá el link completo'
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
              Agregar
            </button>
          </div>
          {error ? (
            <p
              className="text-[0.6875rem] text-onpanel"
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
