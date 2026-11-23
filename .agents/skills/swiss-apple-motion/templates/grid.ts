import type React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cols, grid, motion, type } from "./theme";

/**
 * Shared timing helpers. Nothing here animates on its own: every function takes
 * the current frame, so the composition stays frame-driven and deterministic.
 * CSS transitions and @keyframes do not render — never reach for them.
 */

/** 0 -> 1 on JobIt's single entrance curve, held at 1 after it lands. */
export const useEntrance = (delayFrames = 0, seconds: number = motion.entrance.seconds) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [delayFrames, delayFrames + seconds * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...motion.entrance.bezier),
  });
};

/**
 * 0 -> 1 on JobIt's island spring (420/34/0.9). This is the ONE piece of
 * physics allowed per piece: reserve it for the element that should feel like
 * it has weight — a card landing, the island opening. Everything else eases.
 */
export const useLanding = (delayFrames = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame,
    fps,
    delay: delayFrames,
    config: motion.island,
  });
};

/** Stagger offset in frames for item `index`. JobIt's step, floored at video scale. */
export const staggerFrames = (index: number, fps: number): number => {
  const fromUi = Math.round(motion.stagger.uiSeconds * fps);
  const step = Math.max(motion.stagger.minFrames, Math.min(fromUi, motion.stagger.maxFrames));
  const capped = Math.min(index * step, Math.round(motion.stagger.uiCapSeconds * fps));
  return capped;
};

/** Frames for a duration in seconds, rounded — never a magic number inline. */
export const secs = (seconds: number, fps: number): number => Math.round(seconds * fps);

/** The fps of the composition, since every timing value here derives from it. */
export const useFps = (): number => useVideoConfig().fps;

/* ------------------------------------------------------------------ geometry */

/** Content width: the 12 (landscape) or 6 (square, vertical) columns. */
export const contentWidth = (columns: number): number => cols(columns);

/** Left edge of column `index` (0-based), relative to the frame. */
export const colX = (index: number): number => grid.margin + index * (grid.column + grid.gutter);

/** Width of `count` columns starting at `index`. */
export const spanX = (count: number): number => cols(count);

/* ------------------------------------------------------------------ type sets */

/** Flush left, ragged right. Centred type is not this design system. */
export const textStyle = (
  level: keyof typeof type,
): React.CSSProperties => {
  const t = type[level];
  return {
    margin: 0,
    fontSize: t.size,
    lineHeight: t.leading,
    letterSpacing: t.tracking,
    fontWeight: t.weight,
    textAlign: "left",
    textWrap: "pretty",
  };
};

/** Labels are the one place tracking goes positive, and the only uppercase. */
export const labelStyle = (): React.CSSProperties => ({
  ...textStyle("label"),
  textTransform: "uppercase",
});

export { grid, cols, type, motion };
