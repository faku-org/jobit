# Direction — Swiss discipline, Apple motion, JobIt's blue

Read this before writing a composition. `theme.ts` holds the values; this file
holds the rules that make the values mean something.

## The thesis

Swiss design (the International Typographic Style, Zurich/Basel, 1950s) is a
**static** discipline: the grid, flush-left ragged-right type, asymmetric
balance, extreme scale jumps, generous measured white space, no ornament, one
functional accent. Apple's contribution is **motion with physics and restraint**:
things respond immediately, settle instead of stopping, and every timing value
is defensible.

Neither tradition tells you how a Swiss poster should move. That gap is where
bad motion graphics come from: you import the web's defaults (fade-up, bounce,
parallax, drift, Ken Burns) and the result is neither Swiss nor Apple — it is a
slideshow with easing.

The resolution, and the thing this skill exists to enforce:

> **The grid is the subject of the motion. Nothing moves that is not part of the
> structure. Every frame must survive as a poster.**

A piece is built by *assembling* a composition in reading order and then
*holding* it. It is not a sequence of animated objects.

## The grid

Derived in `scripts/grid.py`. The rule is one line: **the margin equals one
column plus one gutter**, which forces the column width from the frame width.

| format | frame | cols | column | gutter | margin | content |
| --- | --- | --- | --- | --- | --- | --- |
| landscape 16:9 | 1920×1080 | 12 | 100 | 40 | 140 | 1640×800 |
| vertical 9:16 | 1080×1920 | 6 | 100 | 40 | 140 | 800×1640 |
| square 1:1 | 1080×1080 | 6 | 100 | 40 | 140 | 800×800 |

Same column, same gutter, same margin in every format — the landscape frame is
the square grid split in two. That is why one composition re-renders correctly
in all three: 12 columns of 100 is 6 columns of 100 with a split down the middle.
Re-run `grid.py --check` after any change to the ladder; it fails the build if
the arithmetic stops resolving.

- **Baseline 40px.** Every element's `top` snaps to a multiple of 40 (`snap()`).
  An element placed at 497 is a bug, not a judgement call.
- **Content never enters the margin.** 140 > Remotion's 80/100 safe area, so the
  margin already clears the edges of any device the piece is watched on.
- **Occupied columns are stated, not implied.** When you plan a scene, write
  which columns each block occupies (`title: cols 1–8, figure: cols 9–12`).
  A Swiss layout is a set of decisions about measure, not a set of `flex` gaps.

## Composition

- **One thing is noticed first in every scene.** Decide which, build the frame
  around it, and put everything else a full rung down the ladder. There is no
  "and also".
- **Asymmetry over centring.** Centred type, centred stacks and centred
  compositions are banned outright. Balance comes from mass against space.
- **Empty columns are a decision.** "I had nothing to put there" and "this scene
  needs four columns of nothing" produce different pieces; be able to say which.
- **Extremes, not increments.** Size jumps of 3× or more (240 against 48 is
  right; 60 against 48 is not). Weight extremes: 400 against 800, never 400
  against 500. The `--check` gate enforces a 3× spread across the ladder.
- **A hairline is a thread, never a box.** JobIt's `line` (ink at 10%) draws
  structure. No borders around content blocks, no card outlines to "contain"
  things — that is a UI reflex, not a layout.
- **Radii.** The app's 12px card radius reads as a hairline at video scale;
  double it. Panel 24, chip 16, pill 999. Nothing else.
- **Shadows only from the token set**, and only on a surface that is genuinely
  floating. A Swiss poster has no drop shadows; a floating Apple material has one.
  Use it once, on the one element that floats.

## Typography

Ladder (for a 1080 short side; scale by `shortSide/1080`):

| rung | size | leading | tracking | weight | use |
| --- | --- | --- | --- | --- | --- |
| display | 240 | 0.92 | −0.030em | 800 | the one line the piece exists for |
| title | 120 | 0.98 | −0.020em | 800 | scene headline |
| lead | 72 | 1.10 | −0.010em | 400 | supporting sentence |
| body | 48 | 1.30 | 0.000em | 400 | secondary copy, captions |
| label | 32 | 1.20 | +0.080em | 600 | uppercase kicker, units, source line |

- **Tracking is size-specific and never one value.** Negative as type grows,
  positive only for the uppercase label rung. A single `letter-spacing`
  everywhere is wrong somewhere.
- **Leading is size-specific and inverted against size** — tight on display,
  loose on body. This is Apple's rule and Swiss practice agrees.
- **No font-size is ever chosen by feel.** If a size is not on the ladder, either
  the ladder is wrong (change it and re-run `--check`) or the element does not
  belong in the frame.
- **Typeface: Archivo**, loaded explicitly through `@remotion/google-fonts`.
  A neo-grotesque in the Akzidenz/Helvetica line that Swiss design was built on.
  Never the system stack — on a render host `-apple-system` resolves to whatever
  fontconfig has, and the same project would render differently on another
  machine. Never Inter, Roboto or Space Grotesk.
- **Copy is flush left, ragged right.** Never justified (river gaps), never
  centred, never an italic accent word inside a headline.
- **Numerals are tabular** (`font-variant-numeric: tabular-nums`) whenever a
  number is on screen. A counter that shifts sideways looks broken.
- **Colour of copy:** on light, `ink` only for normal-size copy (7.56:1). `soft`
  is allowed at 48px and up (3.75:1 — large-text floor). `muted`, `faint`, `brand`
  and `sky` never carry text — they are hairlines, fills and the aura thread.
  On dark, `ink` and `soft` both carry copy comfortably (16.8:1 / 14.1:1).

## Colour

- **One accent: JobIt brand blue.** Not two, not a gradient between two.
- **Light or dark, one per piece.** Both are complete themes (the dark theme is
  not a filter). Pick one, and be able to say why the piece is that one.
- **The ground is flat.** `mist` light, near-black dark. No gradient mesh, no
  animated background, no noise, no grain, no vignette.
- **The only gradient in the system is the aura's** conic thread, plus the blur
  behind it. Nothing else interpolates colour.
- **Tints, when a block needs to read as filled:** brand at 6% over the surface
  (JobIt's own `.aura` fill). One tint level; there is no 4%, 8%, 12% ladder.

## Motion

The ladder. Every entrance in a piece should be one of these rows.

| element | how it enters | curve | duration | stagger |
| --- | --- | --- | --- | --- |
| hairline rule | wipes along its axis from the margin | entrance | 0.45s | first |
| label rung | opacity + 8px rise | entrance | 0.45s | +3 frames |
| title / display | opacity + 12–20px rise | entrance | 0.45s | +3 frames per rung |
| body block | opacity + 12px rise | entrance | 0.45s | +3 frames per line group |
| a floating panel | lands: opacity + 24px + 0.97→1 scale | island spring | physics | on cue |
| the aura | rotates | linear, frame-driven | 8s/turn, 2.6s busy | n/a |
| anything leaving | reverse along its entry path | exit | 0.35s | — |

Rules that are not in the table:

1. **Motion travels on the grid axes.** Horizontal and vertical, plus opacity.
   No diagonals, no drift, no rotation, no 3D tilt, no perspective. The aura is
   the only rotation in the system, and it exists because JobIt's CSS has it.
2. **Entrances move 1–2 baselines at most** (12–24px, up to 40 for a panel).
   A large travel distance reads as scrolling content; a small one reads as the
   composition setting.
3. **One spring per piece.** JobIt's island spring (420/34/0.9, ζ≈0.87) is the
   only physics in the system, and it means *this element has weight*. Two
   springs and neither reads as physical; zero is also acceptable.
4. **Stagger is measured in frames, and the UI's step does not transfer.**
   JobIt uses 45ms; at 30fps that is 1.35 frames — invisible in a render. Floor
   of 3 frames, cap the total (15 frames) so long lists stay snappy, exactly as
   JobIt caps its own.
5. **Exits are shorter than entrances and retrace the entry path** (0.35s against
   0.45s). In from the left, out to the left.
6. **Entrances ease out, never in.** `cubic-bezier(0.16, 1, 0.3, 1)` — JobIt's
   single entrance curve. No `ease-in-out` symmetric curves, no linear anything
   except the aura's rotation.
7. **Hold long enough to read.** A title needs 0.8s, a line of copy 1.2s, and
   the final poster 1.0s minimum. Before you cut, ask whether you could have read
   it on a phone at arm's length.
8. **The final state is a poster.** The piece ends on a held, complete, static
   composition — the same one that would work as the thumbnail.
9. **Cuts, not dissolves.** A cross-fade superimposes two grids, which is the one
   thing this layout cannot survive. Hard cut between scenes; if a transition is
   unavoidable, it is a wipe along a grid axis.
10. **No sound by default.** JobIt has no sonic brand. If a track is supplied,
   land cuts on its beats, and say so in the brief; do not invent a music bed.

Two spacing rules that are easy to miss until a gate catches them:

- **An aura element keeps one gutter (40px) of clearance from the margin edge.**
  The bloom sits at `inset: -6` with an 18px blur, so it reaches roughly 30px past
  the rim. Place an aura panel at its grid position minus one gutter on the side
  facing the margin, or the halo lands inside the margin and the composition is
  off the grid.
- **Set every text block's width in columns, and check that it does not wrap.**
  A block that wraps to one more line than planned runs past the bottom margin —
  it will not look broken, it will look like a slightly deeper paragraph, and it
  is still a broken grid. Give the block enough columns to hold one line per
  intended line, and verify with the margin check rather than by eye.

## The aura — the one semantic device

In JobIt's CSS the aura is explicitly *"the only mark that says 'this was written
by the site, not by you'"*. It carries meaning, so it obeys meaning's rules:

- **One aura per piece, at most.** It is not a decorative frame for a card.
- It appears where the machine's output appears: a parsed CV, a matched offer,
  a generated answer. Never on a button, a logo, or an arbitrary panel.
- Its recipe is fixed: conic thread on the rim (`aura-spin`, 8s per turn — 2.6s
  when busy), bloom behind at 55% and 18px blur, glass edge masked away from the
  centre with `radial-gradient(ellipse 76% 70% …)`. Do not tune these.
- Because the thread is 1px, the conic must close on itself — the gradient starts
  and ends on the same colour, or the seam shows as a cut at 0°.

## What the first render will look like if you are not careful

Claude converges on a house style under any instruction, including this one. The
first render usually imports the web's motion defaults. Watch for, and remove:
centred stacks, everything entering at once, `ease-in-out`, a gradient or glow
appearing behind the hero, the aura used as decoration, icons as clip art,
grain or a vignette "for texture", and a Ken Burns push on a still.

Then re-read the banlist in `SKILL.md` and extend it with whatever this render
defaulted to. The banlist is expected to grow; that is how Anthropic's own
frontend guidance says to work (name specific patterns, check the first result,
extend the list).

## Process

1. **Brief first.** Duration, format, one theme (light/dark), the one thing the
   piece is about, where it will be watched. Do not open a code editor before
   these are answered — a 6-second piece and a 30-second piece are different
   designs, not different lengths of the same design.
2. **Beat sheet.** Scene list with a duration for each, in seconds and frames,
   and the focal element of each scene. Text, not code.
3. **Keyframe checkpoints.** Name the frames worth rendering as stills (each
   scene's landing frame, one mid-assembly frame, the final poster). You will
   look at those stills before you render the video — see `SKILL.md`.
4. **Build the poster state first.** Compose the held frame with `GridGuide` on,
   get it right, then add the assembly backwards from it. Composing forward from
   an entrance produces a piece that never resolves.
5. **Render, inspect, fix.** The loop is in `SKILL.md` and is not optional.
