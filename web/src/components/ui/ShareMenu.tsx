import {
  Check,
  Code2,
  Link2,
  MessageCircle,
  Share2,
  Upload,
} from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { useDismissable } from '../../hooks/useDismissable.ts'
import { useT } from '../../hooks/useLocale.ts'
import { fadeUpTransition, press } from '../../lib/motion.ts'
import { type ShareTarget, canShare, copyText, share } from '../../lib/share.ts'
import {
  iconButtonClass,
  menuItemClass,
  popoverClass,
} from '../../lib/styles.ts'

interface ShareMenuProps {
  /** Lo que se comparte, ya armado por quien lo comparte: el menú es el mismo
   * para una oferta y para un servicio. */
  target: ShareTarget
  /** Where the menu hangs from, so it never runs off the right edge. */
  align?: 'left' | 'right'
  /** Clases extra del botón que abre el menú (p. ej. su tamaño de toque). */
  triggerClass?: string
}

function MenuItem({
  icon: Icon,
  children,
  onClick,
}: {
  icon: typeof Link2
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      className={menuItemClass}
      role="menuitem"
      type="button"
      onClick={onClick}
    >
      <Icon aria-hidden className="size-3.5 shrink-0 text-brand" />
      {children}
    </button>
  )
}

/** How long the "copied" line stays up before the menu closes itself. */
const NOTE_MS = 1400

/**
 * Passes the offer along: the system share sheet, a plain link, WhatsApp, or
 * the iframe snippet for whoever wants it on their own page.
 */
export function ShareMenu({
  target,
  align = 'right',
  triggerClass = '',
}: ShareMenuProps) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const t = useT()
  const [failed, setFailed] = useState(false)
  const container = useDismissable<HTMLSpanElement>(open, () => setOpen(false))
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const native = canShare()

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open])

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [
      ...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ??
        []),
    ]
    if (items.length === 0) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      items[(index + 1) % items.length]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      items[(index - 1 + items.length) % items.length]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1]?.focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => {
      setNote('')
      if (!failed) setOpen(false)
    }, NOTE_MS)
    return () => clearTimeout(timer)
  }, [note, failed])

  const copy = (value: string, done: string) => {
    void copyText(value).then((ok) => {
      setFailed(!ok)
      setNote(ok ? done : t('share.failed'))
    })
  }

  const hand = () => {
    void share(target).then((result) => {
      if (result === 'unsupported') copy(target.url, t('share.linkCopied'))
      else setOpen(false)
    })
  }

  return (
    <span ref={container} className="relative inline-flex">
      <m.button
        ref={triggerRef}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={target.label}
        className={`${iconButtonClass} ${triggerClass} ${open ? 'border-brand text-ink' : ''}`}
        type="button"
        whileTap={press}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <Share2 aria-hidden className="size-4" />
      </m.button>

      <AnimatePresence>
        {open ? (
          <m.div
            ref={menuRef}
            animate={{ opacity: 1, y: 0 }}
            className={`${popoverClass} top-full mt-1 w-56 ${align === 'right' ? 'right-0' : 'left-0'}`}
            exit={{ opacity: 0, y: -4 }}
            initial={{ opacity: 0, y: -4 }}
            role="menu"
            transition={fadeUpTransition}
            onKeyDown={onMenuKeyDown}
          >
            {native ? (
              <MenuItem icon={Upload} onClick={hand}>
                {t('share.open')}
              </MenuItem>
            ) : null}

            <MenuItem
              icon={Link2}
              onClick={() => copy(target.url, t('share.linkCopied'))}
            >
              {t('share.link')}
            </MenuItem>

            <a
              className={menuItemClass}
              href={target.whatsapp}
              rel="noreferrer noopener"
              role="menuitem"
              target="_blank"
              onClick={() => setOpen(false)}
            >
              <MessageCircle
                aria-hidden
                className="size-3.5 shrink-0 text-brand"
              />
              {t('share.whatsapp')}
            </a>

            <MenuItem
              icon={Code2}
              onClick={() => copy(target.embed, t('share.embedCopied'))}
            >
              {t('share.embed')}
            </MenuItem>

            <AnimatePresence initial={false}>
              {note ? (
                <m.p
                  animate={{ opacity: 1 }}
                  className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium ${
                    failed ? 'text-muted' : 'text-link'
                  }`}
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  transition={fadeUpTransition}
                >
                  {failed ? null : <Check aria-hidden className="size-3.5" />}
                  {note}
                </m.p>
              ) : null}
            </AnimatePresence>
          </m.div>
        ) : null}
      </AnimatePresence>
    </span>
  )
}
