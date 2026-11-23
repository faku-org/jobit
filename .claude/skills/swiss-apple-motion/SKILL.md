---
name: swiss-apple-motion
description: Use when producing a motion-graphics video piece in Remotion in the Swiss × Apple direction on JobIt's palette — brief, grid, type and motion ladders, the named banlist, and the render → inspect → fix loop. Covers brand pieces, promos, social cuts and end cards; not UI micro-interaction work.
---

# Swiss × Apple motion graphics (JobIt)

A design system for motion pieces, in code. The grid, the type ladder, the
palette and the timings are **derived from JobIt's own source and measured**, not
styled by feel: see `references/jobit-theme.md` for provenance and
`scripts/derive-tokens.py` to reproduce every value.

Read `references/direction.md` before writing a composition. It is the spec;
this file is the procedure.

## When this applies

- A motion-graphics video rendered from code: brand piece, promo, social cut,
  end card, data moment, animated logo lockup.
- Any JobIt (or JobIt-adjacent) piece that must look like JobIt.

**Not** this: UI micro-interactions and page transitions in a web app (that is
`apple-design` / `apple-hig`), or Remotion API mechanics (install the official
Remotion Agent Skills — `npx skills add remotion-dev/skills` — and let them carry
the API). This skill decides *what the piece looks like and how it moves*.

## Non-negotiables

1. **Frame-driven, always.** `useCurrentFrame()` + `interpolate()`. CSS
   `transition`, `@keyframes` and Tailwind animation classes do not render.
2. **The grid is the subject of the motion.** Nothing moves that is not part of
   the structure: rules draw, blocks set in reading order, the composition
   resolves, then it holds.
3. **Every frame survives as a poster.** Pause anywhere and the frame is a
   defensible Swiss layout. This is the video translation of reduced-motion.
4. **One spring per piece, at most** (JobIt's island, 420/34/0.9). Zero is fine.
   Everything else uses the single entrance curve `cubic-bezier(0.16, 1, 0.3, 1)`.
5. **One accent: JobIt blue.** One theme per piece (light or dark), one aura at
   most, no gradients except the aura's thread.
6. **Everything comes from `theme.ts`.** No literal hex, no ad-hoc font size, no
   inline easing. If a value is missing, the theme is wrong — fix the theme and
   re-run the gates.
7. **Discipline in the numbers.** Positions snap to the 40px baseline; type sizes
   only from the ladder; entrances travel 1–2 baselines; exits are shorter than
   entrances and retrace the entry path.

## The grid, in one line

**Margin = column + gutter.** With gutter 40 that lands column 100 / margin 140
on 1920×1080 (12 cols), 1080×1920 (6 cols) and 1080×1080 (6 cols) — the same
module in every format, so one composition re-renders in all three.
Full ladder, type table and composition rules: `references/direction.md`.
Verify the arithmetic after any edit: `python3 scripts/grid.py --check` (exits
non-zero if the ladder falls under Remotion's minimums, the scale spread drops
under 3×, or the columns stop resolving to 100).

## Named bans

Written this way on purpose: Anthropic's guidance is that *"avoid a generic AI
look"* just swaps one default for another, and that naming specific patterns is
what actually steers the model. **Extend this list after every first render** with
whatever the piece defaulted to. It is expected to grow.

Movement and surface:

- gradient meshes, animated background gradients, aurora blobs, or any gradient
  that is not the aura's conic thread
- film grain, noise, vignette, chromatic aberration, "film look", lens flare
- Ken Burns push/pan on a still or a screenshot
- 3D tilt, perspective mockups, floating device frames, parallax layers
- rotation of anything except the aura; diagonal drift; scale-from-zero reveals
- bounce/elastic on anything that was not flicked, `ease-in-out`, or any easing
  applied without a reason you can state in one sentence
- everything entering at once, or a piece where the assembly never resolves into
  a held poster

Layout and type:

- centred headlines, centred stacks, centred anything
- justified text, hyphenated display type, an italic accent word inside a headline
- `01 / 02 / 03` numbered section labels, monospace labels, eyebrow text above a
  headline, decorative brackets or bullet glyphs
- named fonts: Inter, Roboto, Arial, Space Grotesk, the system stack
- a webfont that silently fell back. The `create-video` template ships
  `"sideEffects": ["*.css"]`, so a bare `import "./fonts"` is tree-shaken and
  Archivo never loads — the render comes out in Arial and looks almost right.
  `Frame` takes `family` (the value `loadFont()` returns) for this reason. To
  prove the font loaded, set `font.fallback` to `serif` once and render a still
- display-size figures on the display tracking: tabular digits touch at -0.030em;
  `Counter` uses `figureTracking`
- pill-shaped buttons in a piece with no interface; icons used as clip art
- text anywhere inside the 140px margin, or a size that is not on the ladder
- copy in `muted`, `faint`, `brand` or `sky` — those never carry text

Brand integrity:

- a second accent colour, or `sky`/`brand` used as text
- the aura used as decoration, or more than one aura in a piece
- grey shadows on a blue-tinted palette; a shadow on anything that is not floating
- an emoji, anywhere, ever
- invented JobIt copy, or a logo redrawn/scaled "to taste" instead of placed from
  the brand asset at a grid measure

## Procedure

**0. Brief.** Duration, format (16:9 / 9:16 / 1:1), theme (light or dark), the one
thing the piece is about, and where it will be watched. Do not start coding until
these are answered — a 6s piece and a 30s piece are different designs.

**1. Beat sheet.** Scene list in seconds *and* frames; the focal element of each
scene; which scene (if any) carries the aura. Write it to `PLAN.md` next to the
composition — long builds read the file, not the scrollback.

**2. Scaffold and copy the system in.**

```bash
mkdir -p ~/motion/<piece> && cd ~/motion/<piece>
bun create video .            # blank template; or: bunx create-video@latest --yes --blank .
bunx remotion add @remotion/google-fonts
cp <skill>/templates/theme.ts <skill>/templates/grid.ts <skill>/templates/primitives.tsx src/
```

Keep the Studio running while you build (`bunx remotion studio`) so the piece can
be seen as it changes.

**3. Compose the poster state first**, with `<GridGuide>` on. Get the held frame
right — that is the piece. Then build the assembly backwards from it.

**4. Checkpoint stills.** Render each scene's landing frame plus the final poster
*before* rendering the video:

```bash
bunx remotion still <id> out/poster.png
bunx remotion render <id> out/frames --frames=0,45,90,135 --image-format=png
# then look at them
```

Look at the stills. Fix. Repeat. Rendered frames are cheap; a watched video is
not, and reading a frame is more reliable than remembering one.

**5. Render and gate.**

```bash
bash <skill>/scripts/verify.sh <id> out/<piece>.mp4 1920 1080 30 <seconds>
```

On Windows, `python3` is the Store stub: put a shim first on PATH that execs a
real interpreter (e.g. uv's), written as `/c/...` — a `C:/...` entry is split
at the drive colon. The gate is mechanical and must pass: `ffprobe` reports exactly the briefed
resolution, fps and duration; the palette probe finds no off-palette hue; the
poster still exists. It does not judge aesthetics — that is step 4.

**6. Deliver.** The MP4, one poster PNG, the exact render command, and the path to
the theme the piece used. State what you could not confirm.

## Verification — two gates, not one

- **Mechanical** (`scripts/verify.sh`): the MP4's real specs, the palette, the
  stills. Runs anywhere, needs no eyes.
- **Visual**: the checkpoint stills and the poster, looked at. On a machine with
  no vision available, say so plainly and hand the stills over rather than
  claiming the piece looks right.

Neither gate substitutes for the other. A render that passes `ffprobe` and shows
a centred headline is still a failed piece.

## Files

| file | what it is |
| --- | --- |
| `references/direction.md` | the spec: thesis, grid, composition, type, colour, motion ladder, aura |
| `references/jobit-theme.md` | provenance of every token, the contrast measurements, the aura recipe |
| `references/remotion.md` | the Remotion facts this system depends on, plus commands and licensing |
| `references/working-with-claude.md` | how to brief and steer the model on this work (from Anthropic's own guidance) |
| `templates/theme.ts` | tokens, motion values, grid and type constants — the single source |
| `templates/grid.ts` | geometry and timing helpers (`useEntrance`, `useLanding`, `staggerFrames`, `snap`) |
| `templates/primitives.tsx` | `Frame`, `Rule`, `Display`/`Title`/`Lead`/`Body`/`Label`, `Panel`, `Aura`, `Counter`, `GridGuide` |
| `scripts/grid.py` | derives the grid; `--check` is the pre-render gate on the ladder |
| `scripts/derive-tokens.py` | resolves JobIt's `color-mix()` tokens to literals; `--verify` prints the contrast table |
| `scripts/verify.sh` | render gate: ffprobe specs, palette probe, stills |
| `scripts/palette-gate.py` | samples frames and fails on a colour outside the theme |
