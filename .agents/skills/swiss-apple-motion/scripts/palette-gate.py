#!/usr/bin/env python3
"""Palette gate — fails when a colour that is not JobIt's appears in the render.

Why this exists: the usual failure of a generated motion piece is not a broken
render, it is a correct render with a gradient-blob background, a teal accent or
a purple glow that nobody asked for but nobody checked either. `ffprobe` cannot
see that; this can, without needing eyes.

It samples frames with ffmpeg (no third-party Python packages), builds a coarse
histogram, and classifies every colour that covers more than `--min-share` of the
frame:

  neutral   saturation < 0.12          -> allowed (ground, ink, text, glass)
  blue      hue in [185, 230]          -> allowed (JobIt's whole blue family)
  other                                -> violation

Usage:
  palette-gate.py out/piece.mp4
  palette-gate.py out/poster.png --theme dark --frames 1
Exit code 0 = clean, 1 = violation, 2 = could not run.
"""

import argparse
import collections
import colorsys
import shutil
import subprocess
import sys

# JobIt's blue family spans hue ~196-212 depending on the step; the tolerance
# either side covers the pale mixes (#d8ecfd) and the brand-300/400 stops.
BLUE_HUE_MIN, BLUE_HUE_MAX = 185.0, 230.0
NEUTRAL_SAT = 0.12


def probe(source):
    """(width, height, is_still). A still takes no temporal filter — `fps` and
    `select` on a single-frame input produce an empty stream."""
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height,codec_name", "-of", "csv=p=0", source],
        capture_output=True,
    )
    try:
        parts = out.stdout.decode().strip().split(",")
        codec, w, h = parts[0], int(parts[1]), int(parts[2])
    except (ValueError, IndexError):
        print("could not read the frame size", file=sys.stderr)
        return None
    return w, h, codec in ("png", "mjpeg", "webp", "bmp", "gif")


def sample_raw(source, width, height, frames):
    """Yield raw rgb24 frames of the source, downscaled so the histogram is cheap."""
    if shutil.which("ffmpeg") is None:
        print("ffmpeg not found", file=sys.stderr)
        sys.exit(2)
    probed = probe(source)
    if probed is None:
        sys.exit(2)
    src_w, src_h, still = probed
    out_w = 160
    out_h = max(1, round(src_h * out_w / src_w))
    chain = [] if still else [f"fps={frames}/1"]
    chain.append(f"scale={out_w}:{out_h}:flags=area")
    cmd = [
        "ffmpeg", "-v", "error", "-i", source,
        "-vf", ",".join(chain),
        "-pix_fmt", "rgb24", "-f", "rawvideo", "-",
    ]
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0:
        print(proc.stderr.decode()[-800:], file=sys.stderr)
        sys.exit(2)
    chunk = out_w * out_h * 3
    data = proc.stdout
    for i in range(0, len(data) - chunk + 1, chunk):
        yield data[i:i + chunk], out_w, out_h


def classify(rgb):
    r, g, b = (v / 255 for v in rgb)
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    if s < NEUTRAL_SAT:
        return "neutral", None
    hue = h * 360
    if BLUE_HUE_MIN <= hue <= BLUE_HUE_MAX:
        return "blue", hue
    return "other", hue


def margin_intrusion(source, margin, frames_to_check, ground_rgb, tolerance=14):
    """Report any non-ground pixel inside the margin band.

    The margin rule (content never enters the 140px margin) is the one layout
    promise of this design system that can be checked without looking at the
    frame. Only the four border bands are scanned — that is where a violation
    would be, and it is ~4x cheaper than scanning every pixel of every frame.
    Returns (checked_frames, hits) where hits is a list of (frame, x, y, hex).
    """
    probed = probe(source)
    if probed is None:
        return 0, None
    w, h, still = probed

    chain = [] if still else [f"select='not(mod(n\\,{max(1, frames_to_check)}))'"]
    # ffmpeg 9 removed `-vsync`; on video, pass frames through with -fps_mode.
    # A still takes neither the filter nor the flag.
    cmd = [
        "ffmpeg", "-v", "error", "-i", source,
        *(("-vf", chain[0]) if chain else ()),
        *(("-fps_mode", "passthrough") if not still else ()),
        "-pix_fmt", "rgb24", "-f", "rawvideo", "-",
    ]
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0:
        print(proc.stderr.decode()[-400:], file=sys.stderr)
        return 0, None

    data = proc.stdout
    stride = w * h * 3
    frames = len(data) // stride

    def is_ground(frame, x, y):
        i = (y * w + x) * 3
        r, g, b = frame[i], frame[i + 1], frame[i + 2]
        return (abs(r - ground_rgb[0]) <= tolerance
                and abs(g - ground_rgb[1]) <= tolerance
                and abs(b - ground_rgb[2]) <= tolerance)

    bands = []
    for y in range(0, min(margin, h)):
        bands.append(("top", y, range(w)))
    for y in range(max(0, h - margin), h):
        bands.append(("bottom", y, range(w)))
    for x in range(0, min(margin, w)):
        bands.append(("left", x, None))
    for x in range(max(0, w - margin), w):
        bands.append(("right", x, None))

    hits = []
    for f in range(frames):
        frame = data[f * stride:(f + 1) * stride]
        for side, fixed, xs in bands:
            if side in ("top", "bottom"):
                for x in xs:
                    if not is_ground(frame, x, fixed):
                        hits.append((f, x, fixed, frame[(fixed * w + x) * 3:(fixed * w + x) * 3 + 3]))
            else:
                for y in range(h):
                    if not is_ground(frame, fixed, y):
                        hits.append((f, fixed, y, frame[(y * w + fixed) * 3:(y * w + fixed) * 3 + 3]))
        if len(hits) > 400:
            break
    return frames, hits


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source")
    ap.add_argument("--frames", type=int, default=12, help="frames sampled per second")
    ap.add_argument("--min-share", type=float, default=0.005, help="ignore colours below this share")
    ap.add_argument("--theme", choices=["light", "dark"], default="light")
    ap.add_argument("--expect-ground", default=None, help="hex the ground must be, e.g. #e3f2fd")
    ap.add_argument("--safe-margin", type=int, default=None,
                    help="also check the content bounding box against this margin")
    args = ap.parse_args()

    expected_ground = args.expect_ground or ("#e3f2fd" if args.theme == "light" else "#0a1220")
    ground_rgb = tuple(int(expected_ground.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))

    hist = collections.Counter()
    total = 0
    frames_seen = 0
    for data, w, h in sample_raw(args.source, 1920, 1080, args.frames):
        frames_seen += 1
        for i in range(0, len(data), 3):
            rgb = (data[i] // 8 * 8, data[i + 1] // 8 * 8, data[i + 2] // 8 * 8)
            hist[rgb] += 1
            total += 1
    if total == 0:
        print("no frames sampled", file=sys.stderr)
        sys.exit(2)

    print(f"source {args.source} · {frames_seen} frames sampled · {total} pixels classified\n")
    print("top colours:")
    violations = []
    blue_share = 0.0
    neutral_share = 0.0
    for rgb, count in hist.most_common(8):
        share = count / total
        kind, hue = classify(rgb)
        tag = kind if hue is None else f"{kind} {hue:5.1f}deg"
        print(f"  #{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x}  {share * 100:6.2f}%  {tag}")
    for rgb, count in hist.items():
        share = count / total
        kind, hue = classify(rgb)
        if kind == "blue":
            blue_share += share
        elif kind == "neutral":
            neutral_share += share
        elif share >= args.min_share:
            violations.append((rgb, share, hue))

    # Ground check: the most common colour should be the theme's ground.
    top_rgb = hist.most_common(1)[0][0]
    ground_ok = all(abs(top_rgb[i] - ground_rgb[i]) <= 16 for i in range(3))

    print(f"\nblue family {blue_share * 100:5.2f}% · neutrals {neutral_share * 100:5.2f}%")
    print(f"ground: #{top_rgb[0]:02x}{top_rgb[1]:02x}{top_rgb[2]:02x} "
          f"(expected {expected_ground}) {'ok' if ground_ok else '!!'}")

    print("\nchecks:")
    ok = True
    if not ground_ok:
        print(f"  !! the frame's dominant colour is not the {args.theme} ground")
        ok = False
    else:
        print("  ok  dominant colour is the ground")
    if blue_share < 0.01:
        print("  !! essentially no JobIt blue in the render — is the brand in it at all?")
        ok = False
    else:
        print(f"  ok  brand blue present ({blue_share * 100:.2f}% of pixels)")
    if neutral_share < 0.01:
        print("  !! no neutrals: nothing is reading as ground or type")
        ok = False
    else:
        print(f"  ok  neutrals present ({neutral_share * 100:.2f}%)")
    if violations:
        for rgb, share, hue in sorted(violations, key=lambda v: -v[1])[:10]:
            print(f"  !! #{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x} covers {share * 100:.2f}% at hue {hue:.0f}deg "
                  f"— not JobIt blue and not neutral")
        ok = False
    else:
        print("  ok  every colour above the threshold is JobIt blue or neutral")

    if args.safe_margin is not None:
        print(f"\nmargin band ({args.safe_margin}px):")
        frames_checked, hits = margin_intrusion(
            args.source, args.safe_margin, max(1, args.frames // 3), ground_rgb
        )
        if hits is None:
            fail_note = "could not read the frames for the margin check"
            print(f"  !! {fail_note}")
            ok = False
        elif not hits:
            print(f"  ok  no content inside the {args.safe_margin}px margin "
                  f"across {frames_checked} full-resolution frames")
        else:
            worst = {}
            for f, x, y, rgb in hits:
                worst[(x, y)] = rgb
            shown = list(worst.items())[:6]
            for (x, y), rgb in shown:
                print(f"  !! off the grid: pixel #{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x} at ({x}, {y})")
            print(f"  !! {len(hits)} pixels inside the margin — content is off the grid")
            ok = False

    print("\nPASS" if ok else "\nFAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
