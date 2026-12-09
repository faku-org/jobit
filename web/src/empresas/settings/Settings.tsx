import {
  AtSign,
  Image as ImageIcon,
  Lock,
  Mail,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { useState } from 'react'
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

  return (
    <div>
      <nav
        aria-label={t('panel.areas')}
        className="flex gap-1 overflow-x-auto pb-1"
      >
        {AREAS.map((item) => {
          const Icon = item.icon
          const active = area === item.id
          return (
            <button
              key={item.id}
              aria-current={active ? 'true' : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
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
