import type { ChangelogEntry } from '../changelog.ts'

/** Desplegable con aire y marcas monocromáticas del formulario (#311, #313). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Desplegable con aire y marcas monocromáticas en el perfil',
    en: 'Roomier dropdown and monochrome brand marks in the profile',
    pt: 'Menu suspenso com respiro e marcas monocromáticas no perfil',
  },
  summary: {
    es: 'Al abrir el buscador de títulos o cursos, la primera y la última opción ya no quedan pegadas al borde; las marcas de las redes del formulario ahora son monocromáticas y sin fondo blanco.',
    en: 'When opening the titles or courses picker, the first and last options no longer hug the edge; the social network marks in the form are now monochrome with no white background.',
    pt: 'Ao abrir o buscador de títulos ou cursos, a primeira e a última opção não ficam mais coladas na borda; as marcas das redes do formulário agora são monocromáticas e sem fundo branco.',
  },
  notes: [
    {
      es: 'El contenedor de opciones de `Combobox` suma padding y `scroll-padding` de 8 px arriba y abajo, con el mismo comportamiento de teclado, scroll, foco y roles. Los íconos de `brandIcons.tsx` usan `currentColor`, sin ficha `bg-onpanel`, y los chips de marcas conservan 44 px de toque con dedo y foco visible.',
      en: 'The `Combobox` option container adds 8 px padding and `scroll-padding` at the top and bottom, keeping the same keyboard, scroll, focus and roles. The `brandIcons.tsx` icons use `currentColor`, with no `bg-onpanel` tile, and the brand chips keep 44 px touch targets with a coarse pointer and visible focus.',
      pt: 'O contêiner de opções do `Combobox` ganha padding e `scroll-padding` de 8 px acima e abaixo, mantendo teclado, rolagem, foco e papéis. Os ícones de `brandIcons.tsx` usam `currentColor`, sem ficha `bg-onpanel`, e os chips de marcas mantêm toque de 44 px com ponteiro grosso e foco visível.',
    },
  ],
  issues: [311, 313],
  where: {
    view: 'settings',
    section: 'perfil',
    check: {
      es: 'Abrí el onboarding o el perfil (Configuración → Cuenta y privacidad), abrí el desplegable de títulos o cursos y mirá el aire arriba y abajo; en el paso de links mirá las marcas de las redes en claro y oscuro.',
      en: 'Open the onboarding or the profile (Settings → Account and privacy), open the titles or courses dropdown and check the padding at the top and bottom; in the links step check the network marks in light and dark.',
      pt: 'Abra o onboarding ou o perfil (Configurações → Conta e privacidade), abra o menu de títulos ou cursos e veja o respiro acima e abaixo; no passo de links veja as marcas das redes no claro e no escuro.',
    },
  },
}
