#!/bin/bash
# Single-command user download: first try verified GitHub Actions artifact,
# otherwise compile Swift source locally and place a DMG in ~/Downloads.
set -euo pipefail
REPO='trisanghy/open-iptv-pro'
BRANCH='experiment/swift-native-macos'
NAME='OpenIPTVPro-SwiftLab-mac-arm64.dmg'
OUT="$HOME/Downloads"
mkdir -p "$OUT"
if [[ "$(uname -s)" != 'Darwin' || "$(uname -m)" != 'arm64' ]]; then
 echo 'Chỉ hỗ trợ Mac Apple Silicon (M1/M2/M3/M4...)' >&2; exit 1
fi
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  echo 'Đang tìm artifact Swift Lab mới nhất trên GitHub Actions...'
  RUN="$(gh run list --repo "$REPO" --branch "$BRANCH" --workflow swift-native-macos.yml --status success --limit 1 --json databaseId --jq '.[0].databaseId // empty' || true)"
  if [[ -n "$RUN" ]]; then
    DIR="$(mktemp -d)"
    if gh run download "$RUN" --repo "$REPO" --pattern 'swift-native-mac-*' --dir "$DIR" && find "$DIR" -type f -name "$NAME" | grep -q .; then
      DMG="$(find "$DIR" -type f -name "$NAME" -print -quit)"
      cp "$DMG" "$OUT/$NAME"
      SHA="$(find "$DIR" -type f -name 'SHA256SUMS-SWIFT.txt' -print -quit)"
      if [[ -n "$SHA" ]]; then (cd "$(dirname "$DMG")" && shasum -a 256 -c "$SHA"); fi
      echo "Đã tải: $OUT/$NAME"
      open -R "$OUT/$NAME"
      exit 0
    fi
  fi
fi
printf '%s\n' 'Không có phiên GitHub CLI đã đăng nhập hoặc chưa có artifact. Chuyển sang tự build Swift native trên máy Mac...'
command -v git >/dev/null 2>&1 || { echo 'Cần Xcode Command Line Tools: xcode-select --install'; exit 1; }
command -v xcrun >/dev/null 2>&1 || { echo 'Cần Xcode Command Line Tools: xcode-select --install'; exit 1; }
TMP="$(mktemp -d)"
git clone --quiet --depth 1 --single-branch --branch "$BRANCH" "https://github.com/$REPO.git" "$TMP/repo"
bash "$TMP/repo/swift-native/scripts/build-mac.sh"
cp "$TMP/repo/swift-native/dist/$NAME" "$OUT/$NAME"
echo "Đã tạo: $OUT/$NAME"
open -R "$OUT/$NAME"
