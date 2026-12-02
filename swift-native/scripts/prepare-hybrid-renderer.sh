#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DEST="${1:?renderer destination required}"
SHA=df0ff54191276143bf55eb0244bd670f6a22b3ac
TEMP="$(mktemp -d)"
trap 'rm -rf "$TEMP"' EXIT
cd "$ROOT"
if ! git cat-file -e "$SHA^{commit}" 2>/dev/null; then git fetch --no-tags --depth=1 origin "$SHA"; fi
git archive "$SHA" renderer scripts/prepare-renderer.cjs package.json package-lock.json | tar -xf - -C "$TEMP"
cd "$TEMP"
npm ci --omit=dev --no-audit --no-fund
node scripts/prepare-renderer.cjs
test -s renderer/index.html
test -s renderer/vendor/hls.min.js
test -s renderer/vendor/dash.all.min.js
test -x src-tauri/resources/ffmpeg
mkdir -p "$DEST"
cp -R renderer/. "$DEST/"
printf '%s\n' "$SHA" > "$DEST/source-sha.txt"
cp src-tauri/resources/ffmpeg "$(dirname "$DEST")/ffmpeg"
chmod +x "$(dirname "$DEST")/ffmpeg"
test "$(git --git-dir="$ROOT/.git" rev-parse "$SHA")" = "$SHA"
