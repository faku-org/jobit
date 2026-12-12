import { useId } from 'react'
import { useT } from '../../../hooks/useLocale.ts'
import { DEPARTMENT_NAMES, type Resume } from '../../../lib/resume.ts'
import { LanguagesField } from '../LanguagesField.tsx'
import { LinksField } from '../LinksField.tsx'
import {
  PanelChip,
  PanelField,
  PanelGroup,
  panelInputClass,
} from '../PanelControls.tsx'

interface PerfilStepProps {
  resume: Resume
  onChange: (resume: Resume) => void
}

/**
 * El paso opcional "Tu perfil" del onboarding: lo mismo que Datos y Puesto del
 * CV, en la versión corta. Escribe en el mismo `resume` por los mismos setters
 * de `ResumeSections`, así que lo que se carga acá aparece igual en Perfil.
 */
export function PerfilStep({ resume, onChange }: PerfilStepProps) {
  const id = useId()
  const t = useT()
  const set = (patch: Partial<Resume>) => onChange({ ...resume, ...patch })

  return (
    <div className="space-y-5">
      <PanelField
        hint={t('onboarding.perfil.nameHint')}
        htmlFor={`${id}-name`}
        label={t('onboarding.perfil.name')}
      >
        <input
          autoComplete="name"
          className={panelInputClass}
          id={`${id}-name`}
          maxLength={80}
          type="text"
          value={resume.name}
          onChange={(event) => set({ name: event.target.value })}
        />
      </PanelField>

      <PanelGroup title={t('onboarding.perfil.department')}>
        {DEPARTMENT_NAMES.map((name) => (
          <PanelChip
            key={name}
            active={resume.department === name}
            onClick={() =>
              set({ department: resume.department === name ? '' : name })
            }
          >
            {name}
          </PanelChip>
        ))}
      </PanelGroup>

      <PanelField
        hint={t('onboarding.perfil.cityHint')}
        htmlFor={`${id}-city`}
        label={t('onboarding.perfil.city')}
      >
        <input
          autoComplete="off"
          className={panelInputClass}
          id={`${id}-city`}
          maxLength={60}
          type="text"
          value={resume.city}
          onChange={(event) => set({ city: event.target.value })}
        />
      </PanelField>

      <PanelField
        hint={t('onboarding.perfil.roleHint')}
        htmlFor={`${id}-role`}
        label={t('onboarding.perfil.role')}
      >
        <input
          autoComplete="off"
          className={panelInputClass}
          id={`${id}-role`}
          maxLength={80}
          placeholder={t('onboarding.perfil.rolePlaceholder')}
          type="text"
          value={resume.role}
          onChange={(event) => set({ role: event.target.value })}
        />
      </PanelField>

      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('onboarding.perfil.languages')}
        </p>
        <div className="mt-2">
          <LanguagesField
            value={resume.languages}
            onChange={(languages) => set({ languages })}
          />
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('onboarding.perfil.links')}
        </p>
        <div className="mt-2">
          <LinksField
            value={resume.links}
            onChange={(links) => set({ links })}
          />
        </div>
      </div>
    </div>
  )
}
