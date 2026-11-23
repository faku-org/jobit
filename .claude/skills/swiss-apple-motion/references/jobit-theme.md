# JobIt's palette — provenance and the parts that bite

Nothing in `templates/theme.ts` was chosen by eye. Every value traces to JobIt's
own code, and the ones that needed arithmetic were computed, not estimated.

## Sources

| what | where |
| --- | --- |
| palette (light + dark), aura recipe, shadows, radii, the copy rule | `/srv/jobit/web/src/index.css` |
| motion values (`fadeUpTransition`, `islandTransition`, `stagger`, `FAREWELL_MS`) | `/srv/jobit/web/src/lib/motion.ts` and `components/profile/Onboarding.tsx` |
| brand marks | `/srv/jobit/web/brand/JobIt_Logo.png`, `JobIt_Logo_Fondo.png`, `JobIt_Logo_Alt.png` (3840²), `/srv/jobit/web/public/logo.png` (512²), `og.png` (1200×630) |
| real product copy | `web/index.html` title: *"Ofertas de trabajo en Uruguay, con y sin experiencia · JobIt"*; `README.md` |

If the app's palette changes, re-run `scripts/derive-tokens.py` and paste the
output into `templates/theme.ts`. Do not hand-edit derived values.

## Why the app's tokens had to be re-derived

JobIt expresses several tokens as `color-mix(in srgb, …)`. That is correct in a
browser and wrong in a render: `color-mix()` would be re-evaluated by whatever
browser version does the render, so the same project could produce two different
blues on two machines. `derive-tokens.py` resolves every mix to a literal,
channel-wise in sRGB — which is what `in srgb` means. Do not "improve" it to
oklab; that would change JobIt's colours.

Derived, so you can check the arithmetic:

| token | source expression | resolved |
| --- | --- | --- |
| light `muted` | `color-mix(in srgb, #0d47a1 55%, #fff)` | `#7a9acb` |
| light `soft` | `color-mix(in srgb, #0d47a1 72%, #fff)` | `#517bbb` |
| light `faint` | `color-mix(in srgb, #0d47a1 40%, #fff)` | `#9eb5d9` |
| light `line` | `color-mix(in srgb, #0d47a1 10%, transparent)` | `rgba(13, 71, 161, 0.1)` |
| light aura 3rd stop | `color-mix(in srgb, #90caf9 35%, #fff)` | `#d8ecfd` |
| light `onpanelMuted` / `Faint` / `Wash` | `color-mix(in srgb, #fff N%, transparent)` | 0.78 / 0.56 / 0.14 |
| dark `line` | `color-mix(in srgb, #eef3f8 12%, transparent)` | `rgba(238, 243, 248, 0.12)` |

## The measurement that changes how you use the palette

Video is watched on a phone, often at arm's length, with no zoom, and there is no
"the user can lean in". So the copy pairs were measured rather than assumed
(`derive-tokens.py --verify` reproduces this table):

| pair | ratio | verdict |
| --- | --- | --- |
| light `ink` on `mist` | 7.56:1 | the only normal-size copy colour on light |
| light `ink` on `surface` | 8.63:1 | copy on a white card |
| light `soft` on `mist` | 3.75:1 | copy **only at 48px and up** (large-text floor 3:1) |
| light `muted` on `mist` | 2.51:1 | **never copy** — hairline, fill, thread |
| light `faint` on `mist` | 1.83:1 | **never copy** |
| light `brand` on `mist` | 2.74:1 | **never copy**; accent as fill/thread only |
| light `sky` on `mist` | 1.53:1 | **never copy** |
| dark `ink` / `soft` on `mist` | 16.79:1 / 14.06:1 | dark has room to spare |

`muted` and `faint` are the app's 12px card-text tokens. JobIt's own rule already
says *"Copy is ink (or a lighter ink), never a sky/brand fill used as text"* — the
measurement just tells you how far "a lighter ink" can go before it stops being
legible in a video. On light, that is `soft`, and only at the body rung or above.

## The aura, exactly

JobIt's `.aura` / `.aura-edge` / `.aura-glass` / `.aura-busy` block, translated
to a frame-driven component (`templates/primitives.tsx`, `Aura`):

- **Thread:** `conic-gradient(from <angle>deg, brand, brand-400, #d8ecfd, brand-300,
  brand, brand-400, #d8ecfd, brand)` on `border-box`, with an opaque fill on
  `padding-box`, so the content never sits under the colour. The 8 stops are not
  decorative: the gradient must close on itself or the 1px thread shows a seam at
  0°, which is invisible under a blur but not on a thread.
- **Bloom:** same gradient, `inset: -6px`, `blur(18px)`, `opacity: 0.55`.
- **Glass edge:** `backdrop-filter: blur(18px) saturate(180%)`, masked with
  `radial-gradient(ellipse 76% 70% at 50% 50%, transparent 46%, #000 100%)` so
  only the rim fogs.
- **Rotation:** 8s per turn, 2.6s while the machine is working. In the app this is
  `@keyframes aura-spin`; in a render, CSS keyframes do not run, so the angle is
  `(frame % turnFrames) / turnFrames * 360` — modulo, never `interpolate`, or the
  wrap at 360° snaps.
- **Colour rule:** the thread stays lighter than `ink` so it reads against the
  card, the page *and* the inverted panel. That is why the third stop is a pale
  mix rather than `sky`.

## Brand assets and copy

- The logo is a 3840² RGBA PNG; place it with `<CanvasImage>` from `remotion` and
  size it in grid units (a 4-column mark, never "some pixels").
- End-card copy is JobIt's actual positioning, not invented ad copy:
  *"Ofertas de trabajo en Uruguay, con y sin experiencia"* · *"encontrá tu primer
  empleo"* · filters by rubro, departamento, jornada.
- The app ships an `og.png` at 1200×630. It is a JobIt poster already; when you
  are unsure how the brand wants a frame composed, that is the reference, not a
  memory.

## Radii and elevation at video scale

The app uses `rounded-lg` (8), `rounded-xl` (12), `rounded-2xl` (16), `rounded-full`
on pills. At 1080p those read as hairlines. The video ladder doubles the card
radius and keeps the pill:

| use | video radius |
| --- | --- |
| panel / card | 24 |
| chip | 16 |
| pill, avatar, dot | 999 |

Shadows come from JobIt's `:root` (`--shadow-panel`, `--shadow-card`,
`--shadow-match`, `--shadow-hairline`) and they are **blue-tinted, never grey** —
`rgba(13, 71, 161, …)` and `rgba(33, 150, 243, …)`. A grey shadow on this palette
reads as dirt. Use a shadow at most once per scene, on the element that floats.
