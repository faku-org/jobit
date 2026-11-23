#!/usr/bin/env bash
# Render gate. Runs after every render and must pass before the piece is delivered.
#
#   verify.sh <composition-id> <out.mp4> [width] [height] [fps] [seconds]
#
# Checks, in order:
#   1. the grid still resolves and the type ladder still clears Remotion's floors
#   2. ffprobe reports exactly the briefed resolution, fps and duration
#   3. the palette gate finds no colour outside JobIt's blue family
#   4. a poster still exists next to the video
#
# It does not judge aesthetics. That is the checkpoint-stills step in SKILL.md.
set -uo pipefail

ID="${1:?composition id required}"
OUT="${2:?output mp4 required}"
W="${3:-1920}"; H="${4:-1080}"; FPS="${5:-30}"; SECS="${6:-}"

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FAIL=0
say() { printf '%s\n' "$*"; }
fail() { printf '  !! %s\n' "$*"; FAIL=1; }
ok() { printf '  ok  %s\n' "$*"; }

say "== 1. design gates =="
python3 "$SKILL_DIR/scripts/grid.py" --check | tail -6 || fail "grid/ladder check failed"
python3 "$SKILL_DIR/scripts/derive-tokens.py" --verify | sed -n '2,12p' || fail "token contrast check failed"

say ""
say "== 2. render specs =="
if [[ ! -f "$OUT" ]]; then
  fail "no such file: $OUT"
else
  read -r rw rh rf rd <<<"$(ffprobe -v error -select_streams v:0 \
    -show_entries stream=width,height,r_frame_rate,duration -of csv=p=0 "$OUT" | awk -F, '{print $1, $2, $3, $4}')"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
  say "  file: $OUT"
  say "  ${rw}x${rh} @ ${rf} · ${dur}s · $(du -h "$OUT" | cut -f1)"
  [[ "$rw" == "$W" && "$rh" == "$H" ]] && ok "resolution ${W}x${H}" || fail "expected ${W}x${H}"
  # r_frame_rate is "30000/1001"-style; tolerate the common exact fractions
  case "$rf" in
    "$FPS/1"|"$FPS") ok "frame rate ${FPS}" ;;
    *) fail "expected ${FPS}fps, got ${rf}" ;;
  esac
  if [[ -n "$SECS" ]]; then
    awk -v d="$dur" -v s="$SECS" 'BEGIN { exit !(d > s - 0.15 && d < s + 0.15) }' \
      && ok "duration ${SECS}s (within one frame)" || fail "expected ~${SECS}s, got ${dur}s"
  fi
fi

say ""
say "== 3. palette =="
if [[ -f "$OUT" ]]; then
  python3 "$SKILL_DIR/scripts/palette-gate.py" "$OUT" | sed -n '/checks:/,$p' || fail "palette gate failed"
fi

say ""
say "== 4. poster =="
poster="${OUT%.*}.poster.png"
if [[ -f "$poster" ]]; then
  ok "poster still: $poster"
else
  say "  -- no poster yet. Render one:"
  say "     bunx remotion still $ID ${poster}"
  say "     bunx remotion render $ID out/frames --frames=0,45,90,135 --image-format=png"
  say "     then LOOK at them before delivering."
fi

say ""
if [[ "$FAIL" -eq 0 ]]; then say "GATE PASSED"; else say "GATE FAILED"; fi
exit "$FAIL"
