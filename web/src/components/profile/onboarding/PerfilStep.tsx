import { useId } from 'react'
import { DEPARTMENT_NAMES, type Resume } from '../../../lib/resume.ts'
import { LanguagesField } from '../LanguagesField.tsx'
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
  const set = (patch: Partial<Resume>) => onChange({ ...resume, ...patch })

  return (
    <div className="space-y-5">
      <PanelField
        hint="Cómo te firmás en una postulación. Podés dejarlo vacío."
        htmlFor={`${id}-name`}
        label="Tu nombre"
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

      <PanelGroup title="Departamento">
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
        hint="Barrio o ciudad. No pongas tu dirección."
        htmlFor={`${id}-city`}
        label="Ciudad o barrio"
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
        hint="Con esto el tablero filtra por título."
        htmlFor={`${id}-role`}
        label="Puesto que buscás"
      >
        <input
          autoComplete="off"
          className={panelInputClass}
          id={`${id}-role`}
          maxLength={80}
          placeholder="Cajero, desarrolladora, chofer…"
          type="text"
          value={resume.role}
          onChange={(event) => set({ role: event.target.value })}
        />
      </PanelField>

      <div>
        <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
          Idiomas
        </p>
        <div className="mt-2">
          <LanguagesField
            value={resume.languages}
            onChange={(languages) => set({ languages })}
          />
        </div>
      </div>
    </div>
  )
}
