import type { IconComponent } from '../../lib/icons.tsx'
import {
  Activity,
  Lightbulb,
  ListChecks,
  MessageCircle,
  Users,
} from '../../lib/icons.tsx'
import type { SectionId } from '../../lib/selfTest.ts'

/** Un ícono por sección, para reconocerlas de un vistazo en el índice y la
 * lista. Todos de RuneIcons, por `lib/icons.tsx`. */
export const SECTION_ICONS: Record<SectionId, IconComponent> = {
  gente: MessageCircle,
  equipo: Users,
  orden: ListChecks,
  presion: Activity,
  ideas: Lightbulb,
}
