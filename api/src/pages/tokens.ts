/**
 * Tokens de `web/src/theme.css`, en hex. Los que la app saca de un `color-mix`
 * (muted, soft, faint) se calculan con la misma mezcla en sRGB contra blanco, así
 * lo que muestra `/design` son los números de la app y no una copia a mano.
 */
export type Token =
  | 'mist'
  | 'surface'
  | 'sky'
  | 'brand'
  | 'ink'
  | 'panel'
  | 'onpanel'
  | 'wash'
  | 'link'
  | 'muted'
  | 'soft'
  | 'faint'
  | 'danger'
  | 'dangerSolid'
  | 'ondanger'

export const channels = (hex: string): [number, number, number] => {
  const digits = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ]
}

/** `color-mix(in srgb, hex <share>, #fff)`: la mezcla de la app, en hex. */
export const mixWhite = (hex: string, share: number): string =>
  `#${channels(hex)
    .map((c) =>
      Math.round(c * share + 255 * (1 - share))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`

export const LIGHT: Record<Token, string> = {
  mist: '#e3f2fd',
  surface: '#ffffff',
  sky: '#90caf9',
  brand: '#2196f3',
  ink: '#0d47a1',
  panel: '#0d47a1',
  onpanel: '#ffffff',
  wash: '#e3f2fd',
  link: '#1565c0',
  muted: mixWhite('#0d47a1', 0.86),
  soft: mixWhite('#0d47a1', 0.94),
  faint: mixWhite('#0d47a1', 0.8),
  danger: '#b91c1c',
  dangerSolid: '#b91c1c',
  ondanger: '#ffffff',
}

export const DARK: Record<Token, string> = {
  mist: '#0a1220',
  surface: '#111c2e',
  sky: '#3e6fa3',
  brand: '#4c9ffe',
  ink: '#eef3f8',
  panel: '#17243a',
  onpanel: '#e6effb',
  wash: '#133152',
  link: '#4c9ffe',
  muted: '#c5ced8',
  soft: '#d8e0e8',
  faint: '#9aa6b4',
  danger: '#fca5a5',
  dangerSolid: '#ef4444',
  ondanger: '#2b0505',
}

/** `#0d47a1` → `--ink:#0d47a1;` y así con cada token (`dangerSolid` → `--danger-solid`). */
const tokenVars = (tokens: Record<Token, string>): string =>
  Object.entries(tokens)
    .map(
      ([name, value]) =>
        `--${name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}:${value};`,
    )
    .join('')

const LIGHT_VARS = `${tokenVars(LIGHT)}--primary:var(--panel);--onprimary:var(--onpanel);--line:color-mix(in srgb,var(--ink) 10%,transparent);--edge:color-mix(in srgb,var(--sky) 55%,transparent);--sh-card:0 2px 10px rgba(13,71,161,.08);--sh-panel:0 8px 30px rgba(13,71,161,.28);--sh-hairline:0 1px 2px rgba(13,71,161,.06);--sh-match:0 4px 20px rgba(33,150,243,.14);`
const DARK_VARS = `${tokenVars(DARK)}--primary:var(--brand);--onprimary:var(--mist);--line:color-mix(in srgb,var(--ink) 12%,transparent);--edge:color-mix(in srgb,var(--sky) 70%,transparent);--sh-card:0 2px 10px rgba(6,16,36,.48);--sh-panel:0 8px 30px rgba(6,16,36,.58);--sh-hairline:0 1px 2px rgba(6,16,36,.4);--sh-match:0 4px 20px rgba(76,159,254,.22);`

/**
 * Las propiedades de color de las páginas, para el principio de la hoja de
 * estilos: claro por defecto, oscuro con `data-theme` o, sin script, con
 * `prefers-color-scheme`. El resto de las reglas vive en `css/*.css`.
 */
export const tokensCss =
  (): string => `:root { color-scheme: light dark; ${LIGHT_VARS} }
[data-theme='dark'] { color-scheme: dark; ${DARK_VARS} }
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) { color-scheme: dark; ${DARK_VARS} } }
`
