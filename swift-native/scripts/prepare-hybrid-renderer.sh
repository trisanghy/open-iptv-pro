#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DEST="${1:?renderer destination required}"
VERSION="${2:?Swift bundle version required}"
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
# Change only product identity in the Swift bundle, not the pinned Rust renderer source.
python3 - "$DEST/index.html" "$VERSION" <<'PY'
import pathlib, re, sys
path = pathlib.Path(sys.argv[1])
version = sys.argv[2]
assert re.fullmatch(r"\d+\.\d+\.\d+", version), "Invalid Swift version"
html = path.read_text(encoding="utf-8")
html, n = re.subn(r"<title>Open IPTV Pro · Rust Lab[^<]*</title>", "<title>Open IPTV Pro · Swift Lab " + version + "</title>", html)
assert n == 1, "Rust renderer title contract changed"
html, n = re.subn(r'<small>RUST LAB <span class="version">[^<]*</span></small>', '<small>SWIFT LAB <span class="version">' + version + '</span></small>', html)
assert n == 1, "Rust renderer sidebar identity contract changed"
path.write_text(html, encoding="utf-8")
PY
node "$ROOT/swift-native/scripts/test-swift-pip.cjs"
cp "$ROOT/swift-native/scripts/swift-pip-adapter.js" "$DEST/swift-pip-adapter.js"
python3 "$ROOT/swift-native/scripts/patch-swift-pip.py" "$DEST"
printf '%s\n' "$SHA" > "$DEST/source-sha.txt"
cp src-tauri/resources/ffmpeg "$(dirname "$DEST")/ffmpeg"
chmod +x "$(dirname "$DEST")/ffmpeg"
test "$(git --git-dir="$ROOT/.git" rev-parse "$SHA")" = "$SHA"
