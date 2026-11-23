#!/usr/bin/env python3
"""Swiss x Apple motion grid — the arithmetic, not a taste call.

Rule: the page margin equals one column plus one gutter (the classic Swiss
move: the margin is the same measure as a column, so the type block and the
margin share one rhythm). That single rule forces the column width:

    W = 2*m + N*c + (N-1)*g      with m = c + g
      = (N+2)*c + (N+1)*g
    c = (W - (N+1)*g) / (N+2)

Pick a gutter and the column falls out. For g = 40 the same column width
(100px) and margin (140px) land on all three delivery formats, which is why
the ladder below is format-independent: the vertical and square frames are the
landscape grid split in two, not a separate design.

Run it to print the grid table, or pass --check to also validate the type
ladder against Remotion's video-layout minimums and the 40px baseline. It
exits non-zero on a violation, so it works as a CI/pre-render gate.
"""

import sys

BASELINE = 40  # px. Every element's y position snaps to a multiple of this.
GUTTER = 40

# name -> (width, height, columns)
FORMATS = {
    "landscape 16:9": (1920, 1080, 12),
    "vertical 9:16": (1080, 1920, 6),
    "square 1:1": (1080, 1080, 6),
}

# The type ladder for a 1080-wide frame. Sizes are multiples of the 4px
# module; leading is size-specific (tight on display, loose on body).
# `min` is Remotion's official floor for 1080px-wide video (video-layout.md):
# headline 84, important supporting text 44.
LADDER = [
    # name,     size, leading, tracking (em), weight, min
    ("display", 240, 0.92, -0.030, 800, 84),
    ("title", 120, 0.98, -0.020, 800, 84),
    ("lead", 72, 1.10, -0.010, 400, 44),
    ("body", 48, 1.30, 0.000, 400, 44),
    ("label", 32, 1.20, 0.080, 600, 0),
]

# Remotion's safe area at 1080px wide.
SAFE_SIDE_MIN = 80
SAFE_VERTICAL_MIN = 100


def column(width, columns, gutter=GUTTER):
    c = (width - (columns + 1) * gutter) / (columns + 2)
    return c


def table():
    rows = []
    for name, (w, h, n) in FORMATS.items():
        c = column(w, n)
        m = c + GUTTER
        content_h = h - 2 * m
        rows.append(
            {
                "format": name,
                "frame": f"{w}x{h}",
                "columns": n,
                "column": c,
                "gutter": GUTTER,
                "margin": m,
                "content": f"{w - 2 * m:.0f}x{content_h:.0f}",
                "baselines_v": content_h / BASELINE,
            }
        )
    return rows


def main():
    check = "--check" in sys.argv
    ok = True

    print(f"Baseline {BASELINE}px · gutter {GUTTER}px · rule: margin = column + gutter\n")
    header = f"{'format':<16}{'frame':<11}{'cols':>5}{'column':>8}{'gutter':>8}{'margin':>8}{'content':>11}{'baselines':>11}"
    print(header)
    print("-" * len(header))
    for r in table():
        print(
            f"{r['format']:<16}{r['frame']:<11}{r['columns']:>5}{r['column']:>8.1f}"
            f"{r['gutter']:>8}{r['margin']:>8.0f}{r['content']:>11}{r['baselines_v']:>11.1f}"
        )

    if check:
        print("\nLadder (1080-wide frame):")
        print(f"{'level':<10}{'size':>6}{'leading':>9}{'tracking':>10}{'weight':>8}{'floor':>7}")
        for name, size, leading, tracking, weight, floor in LADDER:
            print(f"{name:<10}{size:>6}{leading:>9.2f}{tracking:>10.3f}{weight:>8}{floor:>7}")
            if size < floor:
                print(f"  !! {name} is below Remotion's {floor}px floor for video")
                ok = False

        print("\nChecks:")
        sizes = [s for _, s, *_ in LADDER[:-1]]
        if max(sizes) / min(sizes) < 3:
            print("  !! type scale spread is under 3x — Swiss hierarchy wants extremes")
            ok = False
        else:
            print(f"  ok  scale spread {max(sizes) / min(sizes):.1f}x (extremes, not 1.5x steps)")

        for r in table():
            if r["column"] <= 0 or abs(r["column"] - 100) > 0.5:
                print(f"  !! {r['format']}: column {r['column']:.1f} is not 100 — re-derive the gutter")
                ok = False
            if abs(r["baselines_v"] - round(r["baselines_v"])) > 1e-9:
                print(f"  !! {r['format']}: content height is not a whole number of baselines")
                ok = False
            if r["margin"] < SAFE_SIDE_MIN or r["margin"] < SAFE_VERTICAL_MIN:
                print(f"  !! {r['format']}: margin {r['margin']:.0f} is inside Remotion's safe area")
                ok = False
        if ok:
            print("  ok  every format: column 100, whole baselines, margin outside the safe area")
        print("  note: apply --check after any ladder edit; it is the pre-render gate")

    print("\nPASS" if ok else "\nFAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
