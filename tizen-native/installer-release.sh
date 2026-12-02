#!/usr/bin/env bash
# Owner-side signing only. Publication requires main Stable release approval. Never upload certificates.
set -euo pipefail
SOURCE=trisanghy/open-iptv-pro
RUN="${TIZEN_BUILD_RUN:-}"
[[ "$RUN" =~ ^[0-9]+$ ]] || { echo "Set TIZEN_BUILD_RUN to a successful WGT build run from tizen-wgt-installer." >&2; exit 2; }
ARTIFACT=Tizen-Installer-UNSIGNED
MODE="${1:-prepare}"
[[ "$MODE" == prepare ]] || { echo "Publishing retired here. Use the main repository Stable release gate after signing and real-TV validation." >&2; exit 2; }
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
WORK="$HOME/Downloads/Open-IPTV-Pro-Tizen-$RUN"
die(){ printf '%s\n' "$*" >&2; exit 1; }
command -v python3 >/dev/null || die 'Cần Python 3.'
command -v gh >/dev/null || die 'Cần GitHub CLI (gh). macOS: brew install gh'
gh auth status >/dev/null 2>&1 || die 'Hãy đăng nhập trước: gh auth login'
mkdir -p "$WORK"

if [[ "$MODE" == prepare ]]; then
  TIZEN="${TIZEN_CLI:-}"
  if [[ -z "$TIZEN" ]]; then
    TIZEN="$(command -v tizen || true)"
    if [[ -z "$TIZEN" && -x "$HOME/tizen-studio/tools/ide/bin/tizen" ]]; then
      TIZEN="$HOME/tizen-studio/tools/ide/bin/tizen"
    fi
  fi
  [[ -n "$TIZEN" && -x "$TIZEN" ]] || die 'Cần Tizen Studio + Samsung TV Extension, và Certificate Manager với chứng chỉ TV đã cấu hình. Có thể đặt TIZEN_CLI=/đường/dẫn/tizen.'
  printf 'Nhập tên Samsung certificate profile (đã thêm DUID TV): '
  IFS= read -r PROFILE
  [[ -n "$PROFILE" ]] || die 'Chưa có certificate profile.'
  TMP="$(mktemp -d "$WORK/build.XXXXXX")"
  trap 'rm -rf "$TMP"' EXIT
  [[ "$(gh run view "$RUN" -R "$SOURCE" --json headBranch --jq .headBranch)" == tizen-wgt-installer ]] || die 'Wrong source branch.'
  [[ "$(gh run view "$RUN" -R "$SOURCE" --json conclusion --jq .conclusion)" == success ]] || die 'Build has not passed.'
  gh run download "$RUN" -R "$SOURCE" -n "$ARTIFACT" -D "$TMP/artifact"
  UNSIGNED="$(find "$TMP/artifact" -type f -name 'Open-IPTV-Pro-TV-Native-UNSIGNED.wgt' -print -quit)"
  [[ -n "$UNSIGNED" ]] || die 'Không thấy WGT trong artifact.'
  mkdir -p "$TMP/project"
  python3 - "$UNSIGNED" "$TMP/project" <<'PY'
import sys,zipfile,pathlib,xml.etree.ElementTree as ET
src,dest=sys.argv[1:]
with zipfile.ZipFile(src) as z:
    assert z.testzip() is None
    names=set(z.namelist())
    assert {'config.xml','index.html','hls.min.js','dash.all.min.js','mpegts.min.js'} <= names
    assert not {'author-signature.xml','signature1.xml'} & names
    assert ET.fromstring(z.read('config.xml')).attrib['version']=='0.1.52'
    for n in names:
        p=pathlib.PurePosixPath(n)
        assert not p.is_absolute() and '..' not in p.parts
    z.extractall(dest)
PY
  "$TIZEN" build-web -- "$TMP/project"
  "$TIZEN" package -t wgt -s "$PROFILE" -- "$TMP/project/.buildResult"
  SIGNED="$(find "$TMP/project" -type f -name '*.wgt' -print -quit)"
  [[ -n "$SIGNED" ]] || die 'Tizen CLI chưa tạo WGT.'
  cp "$SIGNED" "$WORK/Open-IPTV-Pro-TV-0.1.52.wgt"
  FILE="$WORK/Open-IPTV-Pro-TV-0.1.52.wgt"
fi

[[ -f "$SCRIPT_DIR/verify-signed-wgt.py" ]] || die 'Thiếu bộ xác minh chữ ký.'
python3 "$SCRIPT_DIR/verify-signed-wgt.py" "$FILE" --version 0.1.52 --product
printf 'Signed WGT: %s\n' "$FILE"
printf 'Verify on a real Samsung TV. Keep certificates private; no release is published by this script.\n'
