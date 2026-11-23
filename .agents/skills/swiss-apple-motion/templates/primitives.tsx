import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { colX, cols, grid, labelStyle, motion, staggerFrames, textStyle, type, useEntrance, useLanding } from "./grid";
import { figureTracking, font, shadow, type Theme } from "./theme";

/**
 * The building blocks. They only know the theme, the grid and the frame.
 * Everything moves because the frame changed — no CSS animation anywhere.
 */

/** The ground. `mist` light, near-black dark. No gradient, no texture, ever. */
export const Frame: React.FC<{
  readonly theme: Theme;
  /** Pass the value loadFont() returns: using it is what keeps the font import from being tree-shaken. */
  readonly family: string;
  readonly children?: React.ReactNode;
}> = ({ theme, family, children }) => (
  <AbsoluteFill style={{ backgroundColor: theme.mist, fontFamily: `${family}, ${font.fallback}`, color: theme.ink }}>
    {children}
  </AbsoluteFill>
);

/** A hairline. JobIt's `line` is a 1px thread, never a box. Wipes along its axis. */
export const Rule: React.FC<{
  readonly theme: Theme;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly delayFrames?: number;
  readonly vertical?: boolean;
  readonly color?: string;
}> = ({ theme, x, y, width, delayFrames = 0, vertical = false, color }) => {
  const progress = useEntrance(delayFrames);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: vertical ? 1 : width * progress,
        height: vertical ? width * progress : 1,
        backgroundColor: color ?? theme.line,
      }}
    />
  );
};

/** Type. One component per rung of the ladder, so nobody picks a size by feel. */
type TextProps = {
  readonly theme: Theme;
  readonly children: React.ReactNode;
  readonly x: number;
  readonly y: number;
  readonly delayFrames?: number;
  readonly width?: number;
  readonly color?: string;
  readonly rise?: number;
};

const Rung: React.FC<TextProps & { readonly level: keyof typeof type }> = ({
  theme,
  level,
  children,
  x,
  y,
  delayFrames = 0,
  width,
  color,
  rise = 12,
}) => {
  const p = useEntrance(delayFrames);
  const style = level === "label" ? labelStyle() : textStyle(level);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        color: color ?? theme.ink,
        ...style,
        opacity: p,
        translate: `0px ${(1 - p) * rise}px`,
      }}
    >
      {children}
    </div>
  );
};

export const Display: React.FC<TextProps> = (p) => <Rung {...p} level="display" rise={20} />;
export const Title: React.FC<TextProps> = (p) => <Rung {...p} level="title" rise={16} />;
export const Lead: React.FC<TextProps> = (p) => <Rung {...p} level="lead" />;
export const Body: React.FC<TextProps> = (p) => <Rung {...p} level="body" />;
export const Label: React.FC<TextProps> = (p) => <Rung {...p} level="label" rise={8} />;

/**
 * The one spring in the piece. JobIt's island: a panel that lands with weight.
 * Reserve it — two springs in one piece means neither reads as physical.
 */
export const Panel: React.FC<{
  readonly theme: Theme;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly children: React.ReactNode;
  readonly delayFrames?: number;
  readonly padding?: number;
  readonly inverted?: boolean;
}> = ({ theme, x, y, width, children, delayFrames = 0, padding = 40, inverted = false }) => {
  const land = useLanding(delayFrames);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        padding,
        borderRadius: 24,
        backgroundColor: inverted ? theme.panel : theme.surface,
        color: inverted ? theme.onpanel : theme.ink,
        boxShadow: inverted ? undefined : shadow.card,
        opacity: interpolate(land, [0, 0.35], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: `0px ${interpolate(land, [0, 1], [24, 0], { extrapolateRight: "clamp" })}px`,
        scale: interpolate(land, [0, 1], [0.97, 1], { extrapolateRight: "clamp" }),
      }}
    >
      {children}
    </div>
  );
};

/**
 * JobIt's aura: a conic thread on the rim, a bloom behind it, a masked glass
 * edge. In the app it spins on a CSS keyframe; here the angle is a function of
 * the frame. 8s per turn, 2.6s when the machine is working.
 *
 * Semantics, from JobIt: the aura is the ONLY mark that says "the site wrote
 * this, not you". One per piece. It is not decoration.
 */
export const Aura: React.FC<{
  readonly theme: Theme;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly children?: React.ReactNode;
  readonly delayFrames?: number;
  readonly busy?: boolean;
  readonly radius?: number;
}> = ({ theme, x, y, width, height, children, delayFrames = 0, busy = false, radius = 24 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const turnFrames = (busy ? motion.aura.busyTurnSeconds : motion.aura.turnSeconds) * fps;
  const angle = ((Math.max(0, frame - delayFrames) % turnFrames) / turnFrames) * 360;
  const [a1, a2, a3, a4] = theme.aura;
  const thread = `conic-gradient(from ${angle}deg, ${a1}, ${a4}, ${a3}, ${a2}, ${a1}, ${a4}, ${a3}, ${a1})`;
  const appear = useEntrance(delayFrames, 0.45);

  return (
    <div style={{ position: "absolute", left: x, top: y, width, height, isolation: "isolate" }}>
      {/* Bloom: only what spills past the rim is visible. */}
      <div
        style={{
          position: "absolute",
          inset: motion.aura.haloInset,
          borderRadius: radius,
          background: thread,
          opacity: motion.aura.haloOpacity * appear,
          filter: `blur(${motion.aura.haloBlur}px)`,
        }}
      />
      {/* The thread itself: gradient on border-box, opaque fill on padding-box. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          border: "1px solid transparent",
          background: `linear-gradient(${theme.surface}, ${theme.surface}) padding-box, ${thread} border-box`,
          backgroundOrigin: "padding-box, border-box",
          backgroundClip: "padding-box, border-box",
        }}
      />
      {/* Glass edge, masked away from the centre so copy never sits under it. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          backdropFilter: `blur(${motion.aura.glassBlur}px) saturate(${motion.aura.glassSaturate}%)`,
          WebkitMaskImage:
            "radial-gradient(ellipse 76% 70% at 50% 50%, transparent 46%, #000 100%)",
          maskImage: "radial-gradient(ellipse 76% 70% at 50% 50%, transparent 46%, #000 100%)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, padding: 40, borderRadius: radius }}>{children}</div>
    </div>
  );
};

/** Tabular figures. A number that shifts sideways while it counts looks broken. */
export const Counter: React.FC<{
  readonly theme: Theme;
  readonly x: number;
  readonly y: number;
  readonly from: number;
  readonly to: number;
  readonly delayFrames?: number;
  readonly seconds?: number;
  readonly level?: keyof typeof type;
  readonly suffix?: string;
  readonly format?: (n: number) => string;
}> = ({ theme, x, y, from, to, delayFrames = 0, seconds = 1.2, level = "display", suffix = "", format = String }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [delayFrames, delayFrames + seconds * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  const value = Math.round(from + (to - from) * p);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        ...textStyle(level),
        color: theme.ink,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: figureTracking,
        opacity: interpolate(p, [0, 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}
    >
      {format(value)}
      {suffix}
    </div>
  );
};

/**
 * Development only: the 12 columns, the baseline rows, the margin. Turn it on
 * to place things, then delete the element — it must not ship in the render.
 */
export const GridGuide: React.FC<{ readonly theme: Theme; readonly columns: number }> = ({
  theme,
  columns,
}) => {
  const { width, height } = useVideoConfig();
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < columns; i++) {
    lines.push(
      <div
        key={`c${i}`}
        style={{
          position: "absolute",
          left: colX(i),
          top: 0,
          width: 1,
          height,
          backgroundColor: "rgba(255, 0, 0, 0.25)",
        }}
      />,
    );
    lines.push(
      <div
        key={`cw${i}`}
        style={{
          position: "absolute",
          left: colX(i) + cols(1),
          top: 0,
          width: 1,
          height,
          backgroundColor: "rgba(255, 0, 0, 0.1)",
        }}
      />,
    );
  }
  for (let y = 0; y <= height; y += grid.baseline) {
    lines.push(
      <div
        key={`b${y}`}
        style={{
          position: "absolute",
          left: 0,
          top: y,
          width,
          height: 1,
          backgroundColor: y % (grid.baseline * 5) === 0 ? "rgba(0, 128, 255, 0.22)" : "rgba(0, 128, 255, 0.07)",
        }}
      />,
    );
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{lines}</AbsoluteFill>;
};

export { staggerFrames };
