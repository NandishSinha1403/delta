#!/usr/bin/env bash
# App icons and splash screens for the Capacitor apps (web/android, web/ios), drawn from the
# Pad's favicon (web/public/favicon.svg). Needs rsvg-convert (brew install librsvg) and Node 24.
# The outputs are committed; rerun only when the favicon changes.
set -euo pipefail
cd "$(dirname "$0")/../web"
src=public/favicon.svg
out=assets            # @capacitor/assets reads its sources from web/assets/
mkdir -p "$out"
# The δ glyph alone, from the favicon (its background rect removed).
glyph=$(sed -E 's#<rect[^>]*/>##' "$src")
square=$(sed -E 's# rx="[0-9]+"##' "$src")
echo "$square" | rsvg-convert -w 1024 -h 1024 -o "$out/icon-only.png"
# Adaptive Android icon: glyph scaled into the 66% safe zone on a transparent layer.
echo "$glyph" | sed 's#viewBox="0 0 64 64"#viewBox="-16 -16 96 96"#' | rsvg-convert -w 1024 -h 1024 -o "$out/icon-foreground.png"
echo '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#1e293b"/></svg>' | rsvg-convert -o "$out/icon-background.png"
# Splash: a small δ on the Pad's background colour (#111215), light and dark the same.
splash=$(echo "$glyph" | sed -E 's#viewBox="0 0 64 64"#viewBox="-288 -288 640 640"#; s#<svg #<svg style="background:\#111215" #')
echo "$splash" | rsvg-convert -w 2732 -h 2732 -b '#111215' -o "$out/splash.png"
cp "$out/splash.png" "$out/splash-dark.png"
npx --yes @capacitor/assets@4.0.0 generate --android --ios --iconBackgroundColor '#1e293b' --splashBackgroundColor '#111215' --splashBackgroundColorDark '#111215'
