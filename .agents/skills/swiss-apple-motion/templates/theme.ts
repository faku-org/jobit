/**
 * JobIt — video theme.
 *
 * Every value here is copied from JobIt's own CSS, never invented:
 *   palette  -> /srv/jobit/web/src/index.css  (`@theme` + `[data-theme="dark"]`)
 *   motion   -> /srv/jobit/web/src/lib/motion.ts  (fadeUpTransition, islandTransition, stagger)
 *              + the `.aura` / `.aura-busy` keyframe block in index.css
 *   grid     -> scripts/grid.py   (derived, see references/direction.md)
 *   type     -> the ladder in scripts/grid.py, floors from Remotion's video-layout.md
 *
 * The `color-mix()` values in index.css are resolved to literals by
 * scripts/derive-tokens.py, because a render must not depend on the browser
 * re-evaluating a colour function. Regenerate, don't hand-edit those.
 *
 * A piece imports from here. No literal hex in a composition, ever.
 */

/** Light. JobIt's mist ground is light, so `ink` is the only normal-size copy colour (7.56:1). */
export const light = {
  mist: "#e3f2fd",
  wash: "#e3f2fd",
  sky: "#90caf9",
  brand: "#2196f3",
  ink: "#0d47a1",
  surface: "#ffffff",
  panel: "#0d47a1",
  onpanel: "#ffffff",
  // Derived: color-mix(in srgb, ink N%, #fff)
  muted: "#7a9acb", // 2.51:1 on mist — NOT copy. Hairline/fill only.
  soft: "#517bbb", // 3.75:1 on mist — copy at >= 48px only.
  faint: "#9eb5d9", // 1.83:1 — NOT copy.
  line: "rgba(13, 71, 161, 0.1)", // a hairline, not a box
  onpanelMuted: "rgba(255, 255, 255, 0.78)",
  onpanelFaint: "rgba(255, 255, 255, 0.56)",
  onpanelWash: "rgba(255, 255, 255, 0.14)",
  scrim: "rgba(13, 71, 161, 0.35)",
  aura: ["#2196f3", "#64b5f6", "#d8ecfd", "#42a5f5"],
} as const;

/** Dark. Same token names — a piece picks one theme for the whole piece, never both. */
export const dark = {
  mist: "#0a1220",
  wash: "#133152",
  sky: "#3e6fa3",
  brand: "#4c9ffe",
  ink: "#eef3f8",
  surface: "#111c2e",
  panel: "#17243a",
  onpanel: "#e6effb",
  muted: "#c5ced8",
  soft: "#d8e0e8",
  faint: "#9aa6b4",
  line: "rgba(238, 243, 248, 0.12)",
  onpanelMuted: "#d5dde6",
  onpanelFaint: "#b7c2ce",
  onpanelWash: "rgba(230, 239, 251, 0.12)",
  scrim: "rgba(4, 12, 28, 0.72)",
  aura: ["#4c9ffe", "#7ab6ff", "#dbeafe", "#93c5fd"],
} as const;

export type Theme = typeof light;

/** JobIt blue, steps 50–900. Light theme. */
export const brandScale = {
  50: "#e3f2fd",
  100: "#bbdefb",
  200: "#90caf9",
  300: "#64b5f6",
  400: "#42a5f5",
  500: "#2196f3",
  600: "#1e88e5",
  700: "#1976d2",
  800: "#1565c0",
  900: "#0d47a1",
} as const;

/** JobIt blue, steps 50–900. Dark theme (the scale inverts). */
export const brandScaleDark = {
  50: "#0d2137",
  100: "#133152",
  200: "#1a4470",
  300: "#2a5f96",
  400: "#3d7cc0",
  500: "#4c9ffe",
  600: "#7ab6ff",
  700: "#a8ceff",
  800: "#cde0ff",
  900: "#e8f1ff",
} as const;

/** Elevation, straight from index.css `:root`. Colour, never grey. */
export const shadow = {
  panel: "0 8px 30px rgba(13, 71, 161, 0.28)",
  card: "0 2px 10px rgba(13, 71, 161, 0.08)",
  match: "0 4px 20px rgba(33, 150, 243, 0.14)",
  hairline: "0 1px 2px rgba(13, 71, 161, 0.06)",
} as const;

/**
 * Typeface. JobIt's app stack is `-apple-system, BlinkMacSystemFont, "SF Pro Text", …`
 * — correct for the app, useless for a render: on a Linux render host that stack
 * resolves to whatever fontconfig happens to have, and the same project would
 * render differently on another machine. A video loads an explicit webfont.
 *
 * Archivo is a neo-grotesque in the Helvetica/Akzidenz line that Swiss design
 * is built on, it is variable (400–800 usable), and it is not one of the fonts
 * Claude converges on by default.
 */
export const font = {
  /** @remotion/google-fonts/Archivo — load with loadFont("normal", {weights: [...]}) */
  family: "Archivo",
  fallback: '"Helvetica Neue", Helvetica, Arial, sans-serif',
} as const;

/**
 * Geometry. Derived in scripts/grid.py — margin = column + gutter, so every
 * delivery format lands on the same 100px column and 140px margin.
 * Sizes below assume a short side of 1080; scale with `s()`.
 */
export const grid = {
  base: 1080, // short side the ladder is drawn for
  baseline: 40, // every y position snaps to a multiple of this
  column: 100,
  gutter: 40,
  margin: 140,
  /** Landscape is the square grid split in two: 12 columns, same module. */
  columns: { landscape: 12, square: 6, vertical: 6 },
} as const;

/** One column, or `n` columns plus the gutters between them. */
export const cols = (count: number): number => count * grid.column + (count - 1) * grid.gutter;

/** Snap a y position to the baseline grid. Anything off it is a bug, not a choice. */
export const snap = (y: number): number => Math.round(y / grid.baseline) * grid.baseline;

/** Type ladder. Sizes are for a 1080 short side; floors are Remotion's video minimums. */
export const type = {
  display: { size: 240, leading: 0.92, tracking: "-0.030em", weight: 800 },
  title: { size: 120, leading: 0.98, tracking: "-0.020em", weight: 800 },
  lead: { size: 72, leading: 1.1, tracking: "-0.010em", weight: 400 },
  body: { size: 48, leading: 1.3, tracking: "0", weight: 400 },
  label: { size: 32, leading: 1.2, tracking: "0.080em", weight: 600 },
} as const;

/**
 * Tabular figures at display size need air: at the display rung's -0.030em,
 * Archivo's 2 and 4 touch. Numerals get their own tracking, never the word's.
 */
export const figureTracking = "-0.005em";


/**
 * Motion. The numbers are JobIt's, read off its own source; the *rules* about
 * when to use which are in references/direction.md.
 *
 * UI timings are not video timings: JobIt's 45ms stagger is 1.35 frames at
 * 30fps, which is invisible in a render. MIN_STAGGER_FRAMES is the floor.
 */
export const motion = {
  /** JobIt `fadeUpTransition` — "the one entrance curve used across the app". */
  entrance: { seconds: 0.45, bezier: [0.16, 1, 0.3, 1] as const },
  /** JobIt `FAREWELL_MS = 350`. Exits are shorter than entrances. */
  exit: { seconds: 0.35 },
  /** JobIt `islandTransition` — spring, damping ratio ≈ 0.87, slight overshoot. */
  island: { stiffness: 420, damping: 34, mass: 0.9 },
  /** JobIt `stagger(index, step = 0.045, max = 0.36)`. */
  stagger: { uiSeconds: 0.045, uiCapSeconds: 0.36, minFrames: 3, maxFrames: 15 },
  /** Read time. A headline that is on screen for less than this was never read. */
  hold: { title: 0.8, line: 1.2, poster: 1.0 },
  /** JobIt `.aura` / `.aura-busy` — the only rotation in the system. */
  aura: {
    turnSeconds: 8,
    busyTurnSeconds: 2.6,
    haloBlur: 18,
    haloOpacity: 0.55,
    haloInset: -6,
    glassBlur: 18,
    glassSaturate: 180,
    glassTone: 0.28,
  },
} as const;
