# Remotion — the facts this design system depends on

**The authority is Remotion's own Agent Skills, not this file.** Install them and
let them carry the API (`remotion-markup`, `remotion-create`, `remotion-render`,
`remotion-best-practices`). This file records only the handful of facts that
change how a piece is *designed* here, verified against
`github.com/remotion-dev/skills` at v4.0.531 (2026-09-30).

## 1. Everything is frame-driven, and CSS will lie to you

`useCurrentFrame()` + `interpolate()` is the clock. CSS `transition`, CSS
`animation`/`@keyframes` and Tailwind's animation classes **do not render**: the
renderer asks for frame 400 without ever having played frames 1–399.

So JobIt's own CSS cannot be copied into a composition. Its aura is a keyframe
(`aura-spin`, 8s linear infinite); in a render the angle is arithmetic:

```tsx
const turnFrames = motion.aura.turnSeconds * fps;
const angle = ((frame % turnFrames) / turnFrames) * 360; // modulo, not interpolate
```

This is the single most common way a piece looks right in the Studio and wrong in
the MP4.

## 2. The timing API this system uses

```tsx
interpolate(frame, [start, end], [0, 1], {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
  easing: Easing.bezier(0.16, 1, 0.3, 1), // JobIt's one entrance curve
  output: "perceptual-scale",              // required whenever the output is `scale`
})
```

- **Always clamp.** Unclamped output keeps growing after the range and produces
  elements that drift off-frame for the rest of the piece.
- **`Easing.spring({ damping })`** inside `interpolate` for a push with no
  bounce; **`spring({ frame, fps, delay, config })`** when you need the full
  physics triple (`stiffness`/`damping`/`mass`) — which is how JobIt's
  `islandTransition` (420/34/0.9) transfers.
- **Prefer the individual `scale` / `translate` / `rotate` CSS properties** over a
  `transform` string, and keep the `interpolate()` call inline in the `style`
  prop. It keeps values editable in the Studio and avoids order-sensitive
  transform chains.
- **Every duration derives from `fps`** (`0.45 * fps`, or `secs(0.45, fps)`) so
  the same composition re-times itself at 30 or 60. No magic frame numbers.

## 3. Laying a piece out

- Register the composition and its scenes as authored JSX nodes with inline
  metadata and inline `defaultProps` — that is what makes each scene editable
  independently in the Studio. Keep the component and its `<Composition>` in the
  same file so `width`, `height`, `fps`, `durationInFrames` and the defaults sit
  next to the code that uses them.
- Multi-scene: `<Series>` for consecutive scenes with no transition,
  `<TransitionSeries>` when scenes overlap, and account for the overlap in the
  parent duration. Register each scene as its own composition too, so a single
  scene can be rendered and inspected alone — that is exactly what the checkpoint
  stills need.
- Give timed items `premountFor={fps}` (including items starting at frame 0) so
  media and fonts are loaded before they appear.
- Vertical and square frames are the same composition: the grid gives a 6-column
  layout inside a 1080 short side, so only the frame numbers change.

## 4. Fonts must be deterministic

Load the family explicitly and block on it — never rely on a system font stack,
because the render host is not your machine:

```tsx
import { loadFont } from "@remotion/google-fonts/Archivo";
const { fontFamily } = loadFont("normal", { weights: ["400", "600", "800"], subsets: ["latin"] });
```

Use `<CanvasImage>` for stills, `<AnimatedImage>` for GIF/APNG/WebP, and
`staticFile()` for anything in `public/`. Remote URLs render fine but make the
build depend on the network; vendor the asset instead when it is part of the brand.

## 5. Commands

```bash
bun create video <name>              # scaffold (or: npx create-video@latest --yes --blank .)
bunx remotion add @remotion/google-fonts   # add packages at the matching version
bunx remotion studio                 # preview, keep it open while you build
bunx remotion render <id> out/x.mp4 --codec=h264 --pixel-format=yuv420p
bunx remotion render <id> out/frames --frames=0,30,90 --image-format=png
bunx remotion still <id> out/poster.png
```

`--pixel-format=yuv420p` matters: without it, some players show a black frame.
Drop `--muted` only when the piece actually has an audio track.

Official skills and the Claude Code plugin:

```bash
npx skills add remotion-dev/skills
claude plugin marketplace add remotion-dev/claude-code-plugin && claude plugin install remotion@remotion
```

## 6. Licensing

Remotion's **Free License** covers individuals and for-profit organizations of up
to 3 employees, and permits commercial video production; a Company License is
required beyond that (`remotion.pro/license`). Confirm the current terms before
delivering a commercial piece for a client entity that is bigger than that.

## 7. Where the render runs

The render needs Chrome Headless Shell and ffmpeg, and it is CPU-bound: a 6-second
1080p piece is tens of seconds, a 30-second piece with heavy composites is
minutes. On this VPS the system libs Chrome needs are already present
(`libnss3`, `libatk1.0-0t64`, `libatk-bridge2.0-0t64`, `libgbm1`,
`libasound2t64`, `libgtk-3-0t64`, `libcups2t64`, `libxcomposite1`,
`libxdamage1`, `libxrandr2`, `libpango-1.0-0`, `libxkbcommon0`).

Render locally, then hand over the MP4. **Never render on a shared production
host while something else is being served** — the render will happily eat every
core it can see.
