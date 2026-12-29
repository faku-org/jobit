import { assetTiles } from './assets.ts'
import { button, hero, section, webPage } from './components.ts'
import { contrastRatio, ratioText } from './contrast.ts'
import { icon } from './icons.ts'
import { layout } from './layout.ts'
import { subnav } from './nav.ts'
import { DARK, LIGHT, type Token } from './tokens.ts'

/** AA para texto normal: 4,5:1. Lo que no llega se marca con texto, no solo con color. */
const aaChip = (ratio: number): string =>
  ratio >= 4.5
    ? `<span class="chip pass">Pasa AA · ${ratioText(ratio)}</span>`
    : `<span class="chip fail">No pasa AA · ${ratioText(ratio)}</span>`

const CONTRAST_PAIRS: {
  label: string
  text: Token
  bg: Token
  no?: boolean
}[] = [
  { label: 'Texto principal sobre la página', text: 'ink', bg: 'mist' },
  { label: 'Texto principal sobre una tarjeta', text: 'ink', bg: 'surface' },
  { label: 'Etiqueta sobre la página', text: 'muted', bg: 'mist' },
  { label: 'Texto secundario sobre una tarjeta', text: 'soft', bg: 'surface' },
  { label: 'Enlace en texto sobre una tarjeta', text: 'link', bg: 'surface' },
  { label: 'Texto sobre la isla', text: 'onpanel', bg: 'panel' },
  {
    label: 'Azul de marca como letra (no hacer)',
    text: 'brand',
    bg: 'surface',
    no: true,
  },
]

const contrastRow = (pair: (typeof CONTRAST_PAIRS)[number]): string => {
  const cell = (theme: Record<Token, string>): string => {
    const ratio = contrastRatio(theme[pair.text], theme[pair.bg])
    return `<td><span class="sample" style="background:${theme[pair.bg]};color:${theme[pair.text]}">Texto de ejemplo</span><div class="sp">${aaChip(ratio)}</div></td>`
  }
  return `<tr${pair.no ? ' class="no"' : ''}><th scope="row">${pair.label}<br><span class="muted">${pair.text} sobre ${pair.bg}</span></th>${cell(LIGHT)}${cell(DARK)}</tr>`
}

/** Un color de la app: mitad claro, mitad oscuro, con sus hex y su uso. */
const swatch = (
  name: string,
  light: string,
  dark: string,
  role: string,
  sample: string,
  labels: [string, string] = [light, dark],
): string =>
  `<div class="swatch"><div class="pig"><i style="background:${light}" title="Claro"></i><i style="background:${dark}" title="Oscuro"></i></div><div class="who"><b>${name}</b><span class="role">${role}</span><dl><dt>Claro</dt><dd>${labels[0]}</dd><dt>Oscuro</dt><dd>${labels[1]}</dd></dl>${sample}</div></div>`
/** `/design`: los principios, los tokens con sus contrastes y la marca, como se usan en la app. */
export function designPageHtml(): string {
  const title = 'Cómo está diseñado JobIt · JobIt'
  const description =
    'Los principios, los colores con su contraste, la tipografía, el movimiento y los archivos de marca con los que está hecha la interfaz de JobIt, el buscador de trabajo de Uruguay.'

  const principles = [
    [
      'Buscar trabajo no pide nada',
      'No hay cuenta, registro ni nada que aceptar para mirar ofertas.',
    ],
    [
      'La privacidad se ve en la interfaz',
      'Cada panel dice qué se guarda y dónde.',
    ],
    [
      'Primero el contenido',
      'Ofertas, datos y acciones. La decoración no compite.',
    ],
    [
      'Una cosa por pantalla',
      'Las áreas se separan y cada una se guarda sola.',
    ],
    ['En español rioplatense', 'Sin jerga técnica hacia afuera.'],
    [
      'Accesible por defecto',
      'Foco visible, contraste, teclado y lector de pantalla.',
    ],
  ]

  const colors = [
    swatch(
      'mist',
      LIGHT.mist,
      DARK.mist,
      'Fondo de la página y de los campos.',
      `<p class="sample" style="background:var(--mist);color:var(--ink)">Texto principal</p>`,
    ),
    swatch(
      'surface',
      LIGHT.surface,
      DARK.surface,
      'Tarjetas y superficies elevadas.',
      `<p class="sample" style="background:var(--surface);color:var(--ink)">Texto principal</p>`,
    ),
    swatch(
      'sky',
      LIGHT.sky,
      DARK.sky,
      'Bordes y acentos suaves. Nunca letra.',
      `<p class="sample" style="background:var(--surface);border:2px solid var(--sky)">Borde y acento</p>`,
    ),
    swatch(
      'brand',
      LIGHT.brand,
      DARK.brand,
      'Foco, íconos y rellenos. Nunca letra.',
      `<p class="sample" style="background:var(--surface);color:var(--ink)"><span style="color:var(--brand)">${icon('circleCheck', 16)}</span> Foco e ícono</p>`,
    ),
    swatch(
      'ink',
      LIGHT.ink,
      DARK.ink,
      'Texto principal y bordes fuertes.',
      `<p class="sample" style="background:var(--surface);color:var(--ink)">Texto y bordes</p>`,
    ),
    swatch(
      'panel',
      LIGHT.panel,
      DARK.panel,
      'La isla de cabecera y, en claro, los botones llenos.',
      `<p class="sample" style="background:var(--panel);color:var(--onpanel)">Botón lleno</p>`,
    ),
    swatch(
      'onpanel',
      LIGHT.onpanel,
      DARK.onpanel,
      'Texto y botones sobre el panel.',
      `<p class="sample" style="background:var(--panel);color:var(--onpanel)">Texto sobre el panel</p>`,
    ),
    swatch(
      'link',
      LIGHT.link,
      DARK.link,
      'Enlaces y avisos en texto.',
      `<p class="sample" style="background:var(--surface);color:var(--link)">Enlace en texto</p>`,
    ),
    swatch(
      'line',
      'color-mix(in srgb, #0d47a1 10%, #ffffff)',
      'color-mix(in srgb, #eef3f8 12%, #111c2e)',
      'Un pelo, no un recuadro. Ink al 10 % (12 % en oscuro).',
      `<p class="sample" style="background:var(--surface);border-bottom:1px solid var(--line)">Divisor</p>`,
      ['ink 10 %', 'ink 12 %'],
    ),
  ]

  const ratioLightBrand = ratioText(contrastRatio(LIGHT.brand, LIGHT.surface))

  const body = `
${hero(
  'Diseño y marca',
  'Cómo está diseñado JobIt',
  'Buscar trabajo no pide nada, y eso se ve en cada decisión de la interfaz. Esta es la guía pública: los principios, los colores con su contraste, el movimiento y los archivos de marca.',
  [
    button('#color', 'Ver los colores'),
    button('#marca', 'Descargar la marca', 'ghost'),
  ],
)}
${subnav('/design')}
${section(
  'principios',
  'Principios',
  `<ol class="brand-grid">${principles
    .map(
      ([head, text], i) =>
        `<li class="card"><div class="head"><span class="num">${i + 1}</span><h3>${head}</h3></div><p>${text}</p></li>`,
    )
    .join('')}</ol>`,
)}
${section(
  'color',
  'Color',
  `<div class="swatches">${colors.join('')}</div>
<h3>Contraste de los pares de texto</h3>
<p class="prose">El texto normal necesita 4,5:1 para pasar AA. Los números salen de los hex de la app (<code>web/src/theme.css</code>): los que son mezcla de tinta se calculan con la misma fórmula. Lo que no pasa se marca con texto, no solo con color.</p>
<div class="table-wrap"><table>
<thead><tr><th scope="col">Par</th><th scope="col">Claro</th><th scope="col">Oscuro</th></tr></thead>
<tbody>${CONTRAST_PAIRS.map(contrastRow).join('')}</tbody>
</table></div>
<h3>El texto es tinta</h3>
<div class="do-dont">
<div class="yes"><b>Sí</b><p class="sample ink">Texto en tinta sobre la página, con el contraste de la tabla en los dos temas.</p></div>
<div class="no"><b>No</b><p class="sample brand-no">Azul de marca como letra: en claro da ${ratioLightBrand}, por debajo de 4,5:1.</p></div>
</div>
<p class="prose">El azul de marca queda para rellenos, foco e íconos. En oscuro el mismo azul sí llega a AA, pero la regla no cambia entre temas: el texto es tinta en los dos.</p>`,
)}
${section(
  'tipografia',
  'Tipografía',
  `<p class="prose">Onest en una sola familia, servida desde el propio sitio. Pesa 21 KB, se descarga una vez y hasta que llega se lee la del sistema. La I lleva remates para que JobIt no se confunda con una ele. Los tamaños van en <code>rem</code> para que la escala de Preferencias agrande la interfaz entera. Los números que se comparan van con <code>tabular-nums</code>.</p>
<div class="card">
<div class="spec-row"><span class="meta">Título · 1.5rem · 700</span><span style="font-size:1.5rem;line-height:1.25;font-weight:700;letter-spacing:-.02em">Buscar trabajo no pide nada</span></div>
<div class="spec-row"><span class="meta">Subtítulo · 1.1rem · 600</span><span style="font-size:1.1rem;line-height:1.3;font-weight:600">Principios de la interfaz</span></div>
<div class="spec-row"><span class="meta">Cuerpo · 1rem · 1.6</span><span style="font-size:1rem;line-height:1.6">Un buscador de ofertas para el primer empleo, en Uruguay.</span></div>
<div class="spec-row"><span class="meta">Ayuda · .875rem</span><span style="font-size:.875rem;color:var(--muted)">Así se lee un texto de ayuda, debajo de un campo.</span></div>
<div class="spec-row"><span class="meta">Números · tabular-nums</span><span style="font-size:1rem;font-variant-numeric:tabular-nums;font-weight:600">1.234 · 56.789 · 08:30</span></div>
</div>`,
)}
${section(
  'formas',
  'Esquinas, sombras y movimiento',
  `<div class="card">
<div class="spec-row"><div class="radius-box" style="border-radius:1rem" aria-hidden="true"></div><span class="meta">Tarjeta · 1rem (rounded-2xl)</span></div>
<div class="spec-row"><div class="radius-box" style="border-radius:.75rem" aria-hidden="true"></div><span class="meta">Campo y botón · .75rem (rounded-xl)</span></div>
<div class="spec-row"><div class="radius-box" style="border-radius:999px;height:2.5rem;width:7rem" aria-hidden="true"></div><span class="meta">Chip · píldora</span></div>
</div>
<div class="spec-row" style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:1rem">
<div class="shadow-box" style="box-shadow:var(--sh-card)">Tarjeta</div>
<div class="shadow-box" style="box-shadow:var(--sh-panel)">Isla</div>
<div class="shadow-box" style="box-shadow:var(--sh-hairline)">Pelo</div>
<div class="shadow-box" style="box-shadow:var(--sh-match)">Coincidencia</div>
</div>
<p class="prose">Las sombras son luces y pelos, no bordes negros. En teléfono las esquinas pasan a squircle en la app; acá quedan en el radio de arriba.</p>`,
)}
${section(
  'movimiento',
  'Movimiento',
  `<p class="prose">Las páginas de marca casi no se mueven: el movimiento es solo de respuesta al puntero y al teclado. Cuando el sistema o Preferencias piden movimiento reducido, las transiciones se apagan.</p>
<div class="table-wrap"><table class="motion-table">
<thead><tr><th scope="col">Patrón</th><th scope="col">Qué se mueve</th><th scope="col">Por qué</th><th scope="col">Con movimiento reducido</th></tr></thead>
<tbody>
<tr><th scope="row">Botón al pasar el puntero</th><td>Fondo y borde, 150 ms.</td><td>Confirma que es una acción.</td><td>Sin transición.</td></tr>
<tr><th scope="row">Pastilla de página y tarjeta enlazada</th><td>Borde hacia el azul de marca, 150 ms.</td><td>Muestra que es un enlace.</td><td>Sin transición.</td></tr>
<tr><th scope="row">Foco de teclado</th><td>Contorno de 3 px. No se anima.</td><td>Tiene que verse al instante.</td><td>No cambia.</td></tr>
<tr><th scope="row">Enlaces en texto</th><td>Grosor del subrayado al pasar. No se anima.</td><td>Sin retraso al leer.</td><td>No cambia.</td></tr>
</tbody></table></div>
<p class="muted">No hay animaciones de entrada ni de desplazamiento en estas páginas. La app usa su propia política (<code>DESIGN.md</code>, "Movimiento"); acá no se copia.</p>`,
)}
${section(
  'botones',
  'Botones',
  `<div class="card"><div class="specimen-btns" aria-hidden="true"><span class="btn">Primario</span><span class="btn ghost">Secundario</span><span class="btn danger">Destructivo</span></div>
<ul class="check-list" style="margin-top:1rem">
<li>${icon('circleCheck', 16)}<span><b>Primario</b>: relleno panel con texto onpanel. Una sola acción primaria por área.</span></li>
<li>${icon('circleCheck', 16)}<span><b>Secundario</b>: borde sky, texto ink y fondo mist al pasar.</span></li>
<li>${icon('circleCheck', 16)}<span><b>Destructivo</b>: rojo con confirmación cuando borra de verdad.</span></li>
</ul></div>
<p class="muted">Son muestras: aquí no hacen nada.</p>`,
)}
${section(
  'accesibilidad',
  'Accesibilidad',
  `<ul class="check-list">
<li>${icon('circleCheck', 16)}<span>El texto va en tinta o en un tono derivado de ella. Los pares de la tabla pasan AA en claro y en oscuro; el único que no pasa es el de ejemplo.</span></li>
<li>${icon('circleCheck', 16)}<span>El foco se ve siempre: contorno de 3 px en azul de marca, o en blanco sobre la isla.</span></li>
<li>${icon('circleCheck', 16)}<span>Todo se usa con teclado, y el orden de lectura sigue al orden visual.</span></li>
<li>${icon('circleCheck', 16)}<span>Movimiento reducido, alto contraste y escala se respetan, tanto los del sistema como los de Preferencias.</span></li>
<li>${icon('circleCheck', 16)}<span>Las imágenes decorativas van ocultas para el lector de pantalla; las que muestran algo llevan texto alternativo.</span></li>
</ul>`,
)}
${section(
  'marca',
  'La marca',
  `<p class="prose">El nombre es JobIt y es un producto de WeFaber. Se usan los archivos tal cual: sin recolorear, sin estirar y sin ponerles nada encima. Para nombrar el producto en un texto, escribí <strong>JobIt</strong>, con mayúscula en la J y en la I.</p>
${assetTiles()}`,
)}
<p class="muted">Esta página es la versión pública de la guía de diseño de JobIt. Si algo de acá no coincide con la app, manda la app.</p>`

  return layout(webPage(title, description, '/design'), body, { wide: true })
}
