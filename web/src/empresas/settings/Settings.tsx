import {
  AtSign,
  Image as ImageIcon,
  Lock,
  Mail,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
} from '../../lib/icons.tsx'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import type { Company } from '../api.ts'
import { CompanyEmails } from '../CompanyEmails.tsx'
import { Members } from '../Members.tsx'
import { AreaAi } from './AiKeys.tsx'
import { AreaIdentity } from './Identity.tsx'
import { AreaImage } from './Image.tsx'
import { AreaPrivacy } from './Privacy.tsx'
import { AreaSecurity } from './Security.tsx'
import { AreaSocials } from './Socials.tsx'

interface AreaProps {
  company: Company
  onUpdated: (company: Company) => void
  onFail: (cause: unknown) => void
  onLeft: () => void
}

const AREAS = [
  { id: 'ia', label: 'panel.area.ai', icon: Sparkles },
  { id: 'imagen', label: 'panel.area.image', icon: ImageIcon },
  { id: 'identidad', label: 'panel.area.identity', icon: AtSign },
  { id: 'redes', label: 'panel.area.socials', icon: Share2 },
  { id: 'correos', label: 'panel.area.emails', icon: Mail },
  { id: 'privacidad', label: 'panel.area.privacy', icon: ShieldCheck },
  { id: 'miembros', label: 'panel.area.members', icon: Users },
  { id: 'seguridad', label: 'panel.area.security', icon: Lock },
] as const satisfies readonly { id: string; label: MessageKey; icon: unknown }[]

type AreaId = (typeof AREAS)[number]['id']

/**
 * El panel de la empresa, en áreas separadas. Se muestra una por vez para que
 * nada sea un scroll largo, y cada una guarda lo suyo: se puede cerrar una sin
 * tocar las demás. Las áreas no se mezclan nunca.
 */
export function Settings({ company, onUpdated, onFail, onLeft }: AreaProps) {
  const t = useT()
  const [area, setArea] = useState<AreaId>('imagen')
  const props = { company, onUpdated, onFail, onLeft }
  const navRef = useRef<HTMLElement>(null)
  const itemRefs = useRef(new Map<AreaId, HTMLButtonElement>())
  const [fadeLeft, setFadeLeft] = useState(false)
  const [fadeRight, setFadeRight] = useState(false)

  // La barra se desliza con rueda, dedo y teclado, pero sin dibujar su
  // scrollbar (`no-scrollbar`): los bordes se desvanecen solo si hay más
  // áreas fuera de la vista, y el área activa queda siempre a la vista.
  const syncFades = () => {
    const nav = navRef.current
    if (!nav) return
    setFadeLeft(nav.scrollLeft > 4)
    setFadeRight(nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4)
  }

  useEffect(syncFades, [])
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const observer = new ResizeObserver(syncFades)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const nav = navRef.current
    const item = itemRefs.current.get(area)
    if (!nav || !item) return
    const left = item.offsetLeft - (nav.clientWidth - item.clientWidth) / 2
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    nav.scrollTo({ behavior: reduced ? 'auto' : 'smooth', left })
    syncFades()
  }, [area])

  return (
    <div>
      <div className="relative">
        <nav
          aria-label={t('panel.areas')}
          className="no-scrollbar flex gap-1 overflow-x-auto pb-1"
          ref={navRef}
          onScroll={syncFades}
        >
          {AREAS.map((item) => {
            const Icon = item.icon
            const active = area === item.id
            return (
              <button
                key={item.id}
                ref={(node) => {
                  if (node) itemRefs.current.set(item.id, node)
                  else itemRefs.current.delete(item.id)
                }}
                aria-current={active ? 'true' : undefined}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-panel text-onpanel'
                    : 'border border-sky/70 text-ink hover:bg-mist'
                }`}
                type="button"
                onClick={() => setArea(item.id)}
              >
                <Icon aria-hidden className="size-3.5" />
                {t(item.label)}
              </button>
            )
          })}
        </nav>
        {fadeLeft ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-mist to-transparent"
          />
        ) : null}
        {fadeRight ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-mist to-transparent"
          />
        ) : null}
      </div>

      {/* La `key` remonta el área al cambiar: cada una arranca del estado actual
          de la empresa y no de lo que quedó a medio editar en otra. */}
      <div className="mt-3" key={area}>
        {area === 'ia' ? <AreaAi onFail={onFail} /> : null}
        {area === 'imagen' ? <AreaImage {...props} /> : null}
        {area === 'identidad' ? <AreaIdentity {...props} /> : null}
        {area === 'redes' ? <AreaSocials {...props} /> : null}
        {area === 'correos' ? <CompanyEmails {...props} /> : null}
        {area === 'privacidad' ? <AreaPrivacy {...props} /> : null}
        {area === 'miembros' ? <Members {...props} /> : null}
        {area === 'seguridad' ? <AreaSecurity {...props} /> : null}
      </div>
    </div>
  )
}
