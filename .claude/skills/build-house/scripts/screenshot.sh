#!/bin/bash
# Headless-Chrome screenshot + console log, for verifying the site when the Chrome
# extension is not connected. Prefer the production preview (npm run build && npx
# vite preview): the dev server sometimes outlives headless Chrome's time budget.
# usage: screenshot.sh <out_dir> <name> <url> [width] [height]
OUT=$1; NAME=$2; URL=$3; W=${4:-1440}; H=${5:-900}
mkdir -p "$OUT"
PROFILE=$(mktemp -d)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --use-angle=swiftshader --enable-unsafe-swiftshader --disable-extensions \
  --user-data-dir="$PROFILE" --window-size="$W,$H" --virtual-time-budget=20000 \
  --force-prefers-reduced-motion --enable-logging=stderr --v=0 \
  --screenshot="$OUT/$NAME.png" "$URL" 2>"$OUT/$NAME.log"
rm -rf "$PROFILE"
echo "$OUT/$NAME.png"
grep CONSOLE "$OUT/$NAME.log" | grep -iE "error|uncaught|warn" | grep -v "GPU stall" | cut -c1-300
# Note: headless viewport height is ~87 px shorter than the screenshot; a dark band
# at the bottom of the image is outside the page, not a layout bug.
