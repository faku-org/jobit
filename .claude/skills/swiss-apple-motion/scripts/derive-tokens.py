#!/usr/bin/env python3
"""Derive the video theme from JobIt's own CSS instead of eyeballing it.

Source of truth: /srv/jobit/web/src/index.css (`@theme` + `[data-theme="dark"]`).
JobIt expresses several tokens as `color-mix(in srgb, <color> N%, <color>)`.
Remotion must render deterministically, so every one of those has to be
resolved to a literal hex/ rgba() here — a color-mix() inside a composition
would depend on the browser version doing the render.

Interpolation is channel-wise in sRGB, which is what `color-mix(in srgb, ...)`
does (JobIt uses `in srgb`, not oklab — do not "improve" this).

Usage:  python3 derive-tokens.py            # print the TypeScript block
        python3 derive-tokens.py --verify   # print and self-check the mixes
"""

import sys

# --- copied verbatim from /srv/jobit/web/src/index.css -------------------------
LIGHT = {
    "mist": "#e3f2fd",
    "wash": "#e3f2fd",
    "sky": "#90caf9",
    "brand": "#2196f3",
    "ink": "#0d47a1",
    "brand50": "#e3f2fd", "brand100": "#bbdefb", "brand200": "#90caf9",
    "brand300": "#64b5f6", "brand400": "#42a5f5", "brand500": "#2196f3",
    "brand600": "#1e88e5", "brand700": "#1976d2", "brand800": "#1565c0",
    "brand900": "#0d47a1",
    "surface": "#ffffff",
    "panel": "#0d47a1",
    "onpanel": "#ffffff",
}
DARK = {
    "mist": "#0a1220",
    "sky": "#3e6fa3",
    "brand": "#4c9ffe",
    "ink": "#eef3f8",
    "brand50": "#0d2137", "brand100": "#133152", "brand200": "#1a4470",
    "brand300": "#2a5f96", "brand400": "#3d7cc0", "brand500": "#4c9ffe",
    "brand600": "#7ab6ff", "brand700": "#a8ceff", "brand800": "#cde0ff",
    "brand900": "#e8f1ff",
    "muted": "#c5ced8", "soft": "#d8e0e8", "faint": "#9aa6b4",
    "wash": "#133152",
    "onpanelMuted": "#d5dde6", "onpanelFaint": "#b7c2ce",
    "surface": "#111c2e",
    "panel": "#17243a",
    "onpanel": "#e6effb",
}
# ------------------------------------------------------------------------------


def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, weight_a):
    """color-mix(in srgb, a weight_a%, b) -> hex."""
    ra, rb = hex_to_rgb(a), hex_to_rgb(b)
    out = [round(weight_a * ra[i] + (1 - weight_a) * rb[i]) for i in range(3)]
    return "#%02x%02x%02x" % tuple(out)


def alpha(color, a):
    r, g, b = hex_to_rgb(color)
    return f"rgba({r}, {g}, {b}, {a})"


def ts_block():
    ink, sky, brand = LIGHT["ink"], LIGHT["sky"], LIGHT["brand"]
    white = "#ffffff"
    dink, dwhite = DARK["ink"], DARK["onpanel"]

    derived = {
        "muted": mix(ink, white, 0.55),
        "soft": mix(ink, white, 0.72),
        "faint": mix(ink, white, 0.40),
        "line": alpha(ink, 0.10),
        "aura3": mix(sky, white, 0.35),
        "onpanelMuted": alpha(white, 0.78),
        "onpanelFaint": alpha(white, 0.56),
        "onpanelWash": alpha(white, 0.14),
        "scrim": alpha(ink, 0.35),
    }
    dark_derived = {
        "muted": DARK["muted"],
        "soft": DARK["soft"],
        "faint": DARK["faint"],
        "line": alpha(dink, 0.12),
        "wash": DARK["wash"],
        "onpanelMuted": DARK["onpanelMuted"],
        "onpanelFaint": DARK["onpanelFaint"],
        "onpanelWash": alpha(dwhite, 0.12),
        "scrim": "rgba(4, 12, 28, 0.72)",
    }

    lines = []
    lines.append("export const light = {")
    for k in ("mist", "wash", "sky", "brand", "ink", "surface", "panel", "onpanel"):
        v = derived.get(k) or LIGHT.get(k)
        lines.append(f'  {k}: "{v}",')
    for k in ("muted", "soft", "faint", "line", "onpanelMuted", "onpanelFaint", "onpanelWash", "scrim"):
        lines.append(f"  {k}: \"{derived[k]}\",")
    lines.append('  aura: ["' + LIGHT["brand"] + '", "' + LIGHT["brand300"] + '", "' + derived["aura3"] + '", "' + LIGHT["brand400"] + '"] as const,')
    lines.append("} as const;")
    lines.append("")
    lines.append("/** Same token names, dark values — a piece picks one theme, never both. */")
    lines.append("export const dark = {")
    for k in ("mist", "wash", "sky", "brand", "ink", "surface", "panel", "onpanel"):
        v = dark_derived.get(k) or DARK.get(k)
        lines.append(f"  {k}: \"{v}\",")
    for k in ("muted", "soft", "faint", "line", "onpanelMuted", "onpanelFaint", "onpanelWash", "scrim"):
        lines.append(f"  {k}: \"{dark_derived[k]}\",")
    lines.append('  aura: ["#4c9ffe", "#7ab6ff", "#dbeafe", "#93c5fd"] as const,')
    lines.append("} as const;")
    lines.append("")
    lines.append("export const brandScale = {")
    for k in ("50", "100", "200", "300", "400", "500", "600", "700", "800", "900"):
        lines.append(f"  {k}: \"{LIGHT['brand' + k]}\",")
    lines.append("} as const;")
    lines.append("")
    lines.append("export const brandScaleDark = {")
    for k in ("50", "100", "200", "300", "400", "500", "600", "700", "800", "900"):
        lines.append(f"  {k}: \"{DARK['brand' + k]}\",")
    lines.append("} as const;")
    return "\n".join(lines)


def verify():
    """Check only the pairs the skill actually prescribes as copy.

    The light theme is the tight one: JobIt's mist ground (#e3f2fd) is light,
    so `muted` (ink 55% + white, 2.51:1) and `faint` (1.83:1) are card-text
    tokens for the app, not video tokens. `soft` clears the large-text floor
    but not the 4.5:1 normal-text floor, so it is allowed only at >= 48px.
    """

    def lum(c):
        def f(v):
            v /= 255
            return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
        r, g, b = (f(x) for x in c)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b

    def ratio(a, b):
        la, lb = lum(hex_to_rgb(a)), lum(hex_to_rgb(b))
        hi, lo = max(la, lb), min(la, lb)
        return (hi + 0.05) / (lo + 0.05)

    soft_light = mix(LIGHT["ink"], "#ffffff", 0.72)
    ok = True

    # (label, fg, bg, floor, note)
    copy_pairs = [
        ("light  ink on mist", LIGHT["ink"], LIGHT["mist"], 7.0, "the only normal-size copy colour on light"),
        ("light  ink on surface", LIGHT["ink"], LIGHT["surface"], 7.0, "copy on a card"),
        ("light  ink on panel", LIGHT["onpanel"], LIGHT["panel"], 4.5, "inverted panel"),
        ("light  soft on mist", soft_light, LIGHT["mist"], 3.0, ">= 48px only: clears large-text, not normal"),
        ("dark   ink on mist", DARK["ink"], DARK["mist"], 7.0, "dark theme has room to spare"),
        ("dark   soft on mist", DARK["soft"], DARK["mist"], 4.5, "secondary copy on dark"),
        ("dark   ink on panel", DARK["onpanel"], DARK["panel"], 4.5, "inverted panel"),
    ]
    noncopy = [
        ("light  muted on mist", mix(LIGHT["ink"], "#ffffff", 0.55), LIGHT["mist"]),
        ("light  faint on mist", mix(LIGHT["ink"], "#ffffff", 0.40), LIGHT["mist"]),
        ("light  brand on mist", LIGHT["brand"], LIGHT["mist"]),
        ("light  sky on mist", LIGHT["sky"], LIGHT["mist"]),
    ]

    print("Copy pairs — these are the only combinations allowed to carry text:")
    for name, fg, bg, floor, note in copy_pairs:
        r = ratio(fg, bg)
        good = r >= floor
        ok &= good
        print(f"  {'ok ' if good else '!! '}{name:<22}{r:5.2f}:1  floor {floor:<4} {note}")

    print("\nNot copy — never carry text, whatever the size:")
    for name, fg, bg in noncopy:
        print(f"  -- {name:<22}{ratio(fg, bg):5.2f}:1  use as hairline, fill, thread or aura only")

    if ratio(soft_light, LIGHT["mist"]) >= 4.5:
        print("\n  note: soft now clears 4.5:1 — the >= 48px restriction can be relaxed in the skill")
    return ok


if __name__ == "__main__":
    if "--verify" in sys.argv:
        ok = verify()
        print()
    print(ts_block())
    sys.exit(0 if (("--verify" not in sys.argv) or ok) else 1)
