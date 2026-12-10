#!/usr/bin/env bash
# Make small copies of carousel images for fast loading.
# Carousels show these at most 520px wide, so 960px covers retina screens.
# The full-size originals stay untouched for the zoom viewer and SEO.
# Run after adding images: npm run thumbs   (needs cwebp and identify)
set -euo pipefail
cd "$(dirname "$0")/../src/assets"
MAX_WIDTH=960
# Community screenshots are already under 800px wide, so only these two.
for dir in payouts pnl; do
  mkdir -p "$dir/thumbs"
  for src in "$dir"/*.webp; do
    # Not shown in a carousel.
    case "$(basename "$src")" in lifetime.webp | list_pays.webp) continue ;; esac
    out="$dir/thumbs/$(basename "$src")"
    [ -f "$out" ] && [ "$out" -nt "$src" ] && continue
    width=$(identify -format "%w" "$src")
    if [ "$width" -gt "$MAX_WIDTH" ]; then
      cwebp -quiet -q 78 -m 6 -sharp_yuv -resize "$MAX_WIDTH" 0 "$src" -o "$out"
    else
      cp "$src" "$out"
    fi
  done
done
echo "Thumbnails up to date."
