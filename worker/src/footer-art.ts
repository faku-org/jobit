/**
 * El arte del pie: medio Sol de Mayo que sale del borde de arriba y cuyos rayos
 * están hechos de texto real de las ofertas de hoy (puestos y rubros, en
 * mayúsculas y monoespaciado). Los rayos rectos alternan con los ondulados,
 * como el sol de la bandera; hacia abajo se rompen en caracteres sueltos y en
 * unas pocas fichas invertidas, y se apagan contra el fondo del pie.
 *
 * Es una función pura y determinista: el mismo `seed` y las mismas `words`
 * dan siempre el mismo SVG, así la API (páginas del servidor) y la app (React)
 * pintan lo mismo sin compartir nada más que este archivo. Lo importan las dos
 * (`@jobit/worker/footer-art`); vive en `worker/` porque es el paquete que ya
 * comparten.
 *
 * Los colores no se eligen acá: el SVG usa `currentColor` y las variables
 * `--art-sun`, `--art-tile` y `--art-tile-ink`, que pone cada contenedor con
 * sus tokens. El texto va escapado y marcado `aria-hidden` por el contenedor.
 */

export const ART_W = 1440
export const ART_H = 240
/** Tope de glifos en todo el dibujo: rayos, dispersos y fichas. */
export const GLYPH_CAP = 900

/** Alto de un glifo en unidades del dibujo y su avance (ancho + espaciado). */
const FONT = 16
const ADVANCE = 11
/** Radio del sol y dónde empiezan los rayos. */
const SUN_R = 84
const RAY_START = SUN_R + 14
/** Cuánto más lejos del sol arranca cada clase de rayo: juntos, a poca distancia
 * del centro, los renglones se pisarían; así se abren como un abanico. */
const STARTS = [0, 36, 72] as const
/** Rayos de cada lado del centro; el total es impar para que uno caiga abajo. */
const RAYS = 33
const RAY_MAX = 720

/** Vocabulario de respaldo cuando no hay suficientes ofertas (panel, arranque). */
export const FALLBACK_WORDS: readonly string[] = [
  'PRIMER EMPLEO',
  'ATENCIÓN AL CLIENTE',
  'ADMINISTRATIVO',
  'PASANTÍA',
  'VENTAS',
  'LOGÍSTICA',
  'DESARROLLADOR',
  'CAJERO',
  'TELEMARKETING',
  'DISEÑO',
  'COCINA',
  'ENFERMERÍA',
  'CONTADOR',
  'SOPORTE TI',
  'DEPÓSITO',
  'DOCENTE',
  'SIN EXPERIENCIA',
  'REMOTO',
]

export interface FooterArtInput {
  /** Todo lo que cambia el dibujo: la fecha y la lista de ofertas, en una cadena. */
  seed: string
  words: readonly string[]
}

interface ArtRay {
  /** Texto del tramo continuo y cómo se coloca. */
  text: string
  /** Rayo recto: el origen y el ángulo en grados. */
  x: number
  y: number
  angle: number
  length: number
  /** Rayo ondulado: el trazo sobre el que corre el texto. */
  path: string | null
}

interface ArtScatter {
  /** Nivel de desvanecimiento: 1 el más presente, 3 el más tenue. */
  tier: 1 | 2 | 3
  chars: string
  xs: number[]
  ys: number[]
}

interface ArtTile {
  x: number
  y: number
  w: number
  text: string
}

export interface FooterArt {
  width: number
  height: number
  sunX: number
  sunR: number
  rays: ArtRay[]
  scatter: ArtScatter[]
  tiles: ArtTile[]
  /** Cuántos caracteres de texto lleva el dibujo (rayos, dispersos y fichas). */
  glyphs: number
}

/** FNV-1a: de la semilla en texto a un entero. */
export function hashSeed(seed: string): number {
  let hash = 2166136261
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** mulberry32: un generador chico y estable entre motores. */
function rng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round = (value: number): number => Math.round(value * 10) / 10

/** Mayúsculas y solo lo que el monoespaciado dibuja bien. */
const clean = (text: string): string =>
  text
    .toLocaleUpperCase('es')
    .replace(/[^A-ZÁÉÍÓÚÜÑ0-9 /&+.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Las palabras del dibujo a partir de títulos y rubros: limpias, cortas, sin
 * repetir y en un orden que no depende del de entrada (más frecuentes primero,
 * después alfabético). Si quedan pocas se completa con el vocabulario de respaldo.
 */
export function artWords(
  texts: readonly string[],
  limit = 36,
): readonly string[] {
  const counts = new Map<string, number>()
  for (const text of texts) {
    const word = clean(text)
    if (word.length < 3 || word.length > 26) continue
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  const picked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
    .slice(0, limit)
    .map(([word]) => word)
  for (const word of FALLBACK_WORDS) {
    if (picked.length >= 12) break
    if (!picked.includes(word)) picked.push(word)
  }
  return picked
}

/** El día en que se pinta, para que la semilla cambie una vez por jornada. */
export const artDay = (date: Date): string => date.toISOString().slice(0, 10)

/** Cuánto mide el rayo antes de salirse del dibujo. */
function reach(angle: number): number {
  const radians = (angle * Math.PI) / 180
  const cos = Math.abs(Math.cos(radians))
  const sin = Math.sin(radians)
  const sideways = cos > 1e-6 ? ART_W / 2 / cos : Infinity
  const down = sin > 1e-6 ? ART_H / sin : Infinity
  return Math.min(sideways, down, RAY_MAX)
}

function repeat(word: string, count: number): string {
  let text = ''
  while (text.length < count) text += `${word} · `
  return text.slice(0, count).replace(/\s+$/, '·')
}

export function buildFooterArt(input: FooterArtInput): FooterArt {
  const random = rng(hashSeed(input.seed))
  const words = input.words.length > 0 ? input.words : FALLBACK_WORDS
  const sunX = ART_W / 2
  const rays: ArtRay[] = []
  const scatterGroups: Record<
    1 | 2 | 3,
    { c: string[]; x: number[]; y: number[] }
  > = {
    1: { c: [], x: [], y: [] },
    2: { c: [], x: [], y: [] },
    3: { c: [], x: [], y: [] },
  }
  const tiles: ArtTile[] = []
  let glyphs = 0

  for (let index = 0; index < RAYS; index += 1) {
    const angle = 5 + (index * 170) / (RAYS - 1)
    const radians = (angle * Math.PI) / 180
    const cos = Math.cos(radians)
    const sin = Math.sin(radians)
    const left = angle > 90
    const wavy = index % 3 === 1
    const start0 = RAY_START + STARTS[index % 3]!
    const breakY = ART_H * (0.5 + random() * 0.22)
    const full = reach(angle)
    const breakAt = sin > 1e-6 ? breakY / sin : Infinity
    const solidEnd = Math.min(full, breakAt)
    const solidChars = Math.max(0, Math.floor((solidEnd - start0) / ADVANCE))
    const word = words[Math.floor(random() * words.length)] ?? 'JOBIT'
    const pair = `${word} · ${words[Math.floor(random() * words.length)] ?? 'JOBIT'}`

    if (solidChars >= 3) {
      const text = repeat(pair, solidChars)
      if (wavy) {
        const points: string[] = []
        const amplitude = 6
        const wave = 64
        for (let r = start0; r <= solidEnd; r += 8) {
          const offset =
            amplitude * Math.sin(((r - start0) / wave) * 2 * Math.PI)
          points.push(
            `${round(sunX + cos * r - sin * offset)} ${round(sin * r + cos * offset)}`,
          )
        }
        if (left) points.reverse()
        rays.push({
          text,
          x: 0,
          y: 0,
          angle: 0,
          length: solidEnd - start0,
          path: `M${points.join('L')}`,
        })
      } else {
        // En el lado izquierdo el texto va hacia el sol, así no queda cabeza abajo.
        rays.push({
          text,
          x: round(sunX + cos * (left ? solidEnd : start0)),
          y: round(sin * (left ? solidEnd : start0)),
          angle: round(left ? angle - 180 : angle),
          length: solidChars * ADVANCE,
          path: null,
        })
      }
      glyphs += text.length
    }

    // Más allá del corte el rayo se deshace en caracteres sueltos.
    if (full > breakAt) {
      const start = Math.max(breakAt, start0)
      for (let r = start; r <= full; r += ADVANCE) {
        const y = sin * r
        const x = sunX + cos * r
        if (x < 4 || x > ART_W - 4 || y > ART_H - 4) continue
        const progress = (y - breakY) / (ART_H - breakY)
        const keep = 0.62 * (1 - progress) ** 1.4
        if (random() > keep) continue
        const tier: 1 | 2 | 3 = progress < 0.34 ? 1 : progress < 0.67 ? 2 : 3
        const group = scatterGroups[tier]
        group.c.push(word[Math.floor(random() * word.length)] ?? '·')
        group.x.push(round(x))
        group.y.push(round(y + random() * 14 - 4))
      }
      // Una ficha invertida en el corte de algunos rayos.
      if (random() < 0.6 && breakAt > start0 + 120 && breakAt < full - 40) {
        const chars = 2 + Math.floor(random() * 4)
        const slice = Math.floor(random() * Math.max(1, word.length - chars))
        const text = word.slice(slice, slice + chars).replace(/ /g, '·')
        tiles.push({
          x: round(sunX + cos * breakAt - (left ? chars * ADVANCE : 0)),
          y: round(sin * breakAt + random() * 22),
          w: chars * ADVANCE + 6,
          text,
        })
        glyphs += text.length
      }
    }
  }

  const scatter: ArtScatter[] = ([1, 2, 3] as const)
    .map((tier) => {
      const group = scatterGroups[tier]
      return { tier, chars: group.c.join(''), xs: group.x, ys: group.y }
    })
    .filter((group) => group.chars.length > 0)
  for (const group of scatter) glyphs += group.chars.length

  // El tope: si el dibujo se pasó se recortan primero los dispersos más tenues.
  let over = glyphs - GLYPH_CAP
  for (let index = scatter.length - 1; index >= 0 && over > 0; index -= 1) {
    const group = scatter[index]!
    const cut = Math.min(over, group.chars.length)
    group.chars = group.chars.slice(0, group.chars.length - cut)
    group.xs = group.xs.slice(0, group.chars.length)
    group.ys = group.ys.slice(0, group.chars.length)
    over -= cut
    glyphs -= cut
  }
  for (let index = rays.length - 1; index >= 0 && over > 0; index -= 1) {
    const ray = rays[index]!
    const cut = Math.min(over, Math.max(0, ray.text.length - 3))
    ray.text = ray.text.slice(0, ray.text.length - cut)
    ray.length = ray.text.length * ADVANCE
    over -= cut
    glyphs -= cut
  }

  return {
    width: ART_W,
    height: ART_H,
    sunX,
    sunR: SUN_R,
    rays,
    scatter: scatter.filter((group) => group.chars.length > 0),
    tiles,
    glyphs,
  }
}

/** La semilla de un día y un tablero: la misma en el servidor y en la app. */
export const footerArtSeed = (
  words: readonly string[],
  count: number,
  now: Date,
): string => `${artDay(now)}|${count}|${words.slice(0, 8).join(',')}`

/** El SVG del arte para un tablero (cuántas ofertas y qué palabras las dicen). */
export const footerArtFor = (
  words: readonly string[],
  count: number,
  now: Date = new Date(),
): string =>
  footerArtSvg(
    buildFooterArt({ seed: footerArtSeed(words, count, now), words }),
  )

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Un id estable por rayo para que `--i` escalone la entrada. */
export function footerArtSvg(art: FooterArt): string {
  const parts: string[] = []
  parts.push(
    `<svg class="fa" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${art.width} ${art.height}" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false" font-size="${FONT}" font-weight="600">`,
  )
  parts.push(
    `<path class="fa-sun" d="M${art.sunX - art.sunR} 0A${art.sunR} ${art.sunR} 0 0 0 ${art.sunX + art.sunR} 0Z"/>`,
    `<path class="fa-ring" d="M${art.sunX - art.sunR - 7} 0A${art.sunR + 7} ${art.sunR + 7} 0 0 0 ${art.sunX + art.sunR + 7} 0"/>`,
  )
  art.rays.forEach((ray, index) => {
    const style = `style="--i:${index}"`
    if (ray.path) {
      const id = `fa-p${index}`
      parts.push(
        `<g class="fa-ray" ${style}><path id="${id}" d="${ray.path}" fill="none"/><text><textPath href="#${id}">${escape(ray.text)}</textPath></text></g>`,
      )
    } else {
      parts.push(
        `<g class="fa-ray" ${style}><text transform="translate(${ray.x} ${ray.y}) rotate(${ray.angle})" textLength="${ray.length}" lengthAdjust="spacing">${escape(ray.text)}</text></g>`,
      )
    }
  })
  for (const group of art.scatter) {
    parts.push(
      `<text class="fa-s fa-s${group.tier}" style="--i:${24 + group.tier * 2}" x="${group.xs.join(' ')}" y="${group.ys.join(' ')}">${escape(group.chars)}</text>`,
    )
  }
  art.tiles.forEach((tile, index) => {
    parts.push(
      `<g class="fa-tile" style="--i:${20 + (index % 6)}"><rect x="${tile.x}" y="${round(tile.y - FONT + 3)}" width="${tile.w}" height="${FONT + 7}"/><text x="${round(tile.x + 3)}" y="${tile.y}">${escape(tile.text)}</text></g>`,
    )
  })
  parts.push('</svg>')
  return parts.join('')
}

/**
 * Lo único que el dibujo necesita del exterior: colores por variable y una
 * entrada con la línea de tiempo del contenedor (`.foot-art`). Quieto por
 * defecto; solo donde hay `animation-timeline` los rayos aparecen desde el sol
 * al entrar el pie en pantalla, una sola vez. Sin movimiento si la persona lo
 * pidió (sistema o Preferencias).
 */
export const FOOTER_ART_CSS = `.fa{display:block;width:100%;height:100%;fill:currentColor;user-select:none;-webkit-user-select:none;pointer-events:none;font-family:ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace}
.fa text{white-space:pre}
.fa-sun{fill:var(--art-sun,currentColor)}
.fa-ring{fill:none;stroke:currentColor;stroke-width:1;stroke-dasharray:2 5;opacity:.7}
.fa-ray{opacity:.9}
.fa-s1{opacity:.62}.fa-s2{opacity:.38}.fa-s3{opacity:.2}
.fa-tile rect{fill:var(--art-tile,currentColor)}
.fa-tile text{fill:var(--art-tile-ink,#fff)}
@keyframes fa-in{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:no-preference){@supports (animation-timeline:view()){
.foot-art{view-timeline:--fa block}
.fa-sun,.fa-ring,.fa-ray,.fa-s,.fa-tile{transform-box:view-box;transform-origin:50% 0;animation:fa-in 1ms linear both;animation-timeline:--fa;animation-range:entry calc(5% + var(--i,0) * 1.6%) entry calc(45% + var(--i,0) * 1.6%)}
[data-motion='reduce'] .fa-sun,[data-motion='reduce'] .fa-ring,[data-motion='reduce'] .fa-ray,[data-motion='reduce'] .fa-s,[data-motion='reduce'] .fa-tile{animation:none}
}}`
