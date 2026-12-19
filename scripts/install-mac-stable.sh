#!/bin/bash
# Install only the latest verified semantic Stable release, without admin.
set -Eeuo pipefail
REPO=trisanghy/open-iptv-pro
edition="${1:-electron}"
case "$edition" in
 electron) NAME="Open IPTV Pro.app"; ID=org.openiptvpro.desktop ;;
 rust) NAME="Open IPTV Pro Rust Lab.app"; ID=org.openiptvpro.experiments.rustlab ;;
 *) echo "Usage: install-mac-stable.sh [electron|rust]" >&2; exit 2 ;;
esac
die(){ echo "$*" >&2; exit 1; }
[[ "$(uname -s)" == Darwin ]] || die "macOS required."
arch=x64
if [[ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" == 1 ]]; then arch=arm64; fi
tmp=$(mktemp -d)
stage=""
mounted=0
installed=0
target=""
cleanup(){
  if [[ -n "$stage" && -d "$stage" ]]; then
    if [[ "$installed" == 0 && -e "$stage/previous.app" ]]; then
      if [[ ! -e "$target" && ! -L "$target" ]] && mv "$stage/previous.app" "$target"; then :
      else echo "Previous application preserved at $stage/previous.app" >&2; stage=""; fi
    fi
    [[ -z "$stage" ]] || rm -rf -- "$stage"
  fi
  if [[ "$mounted" == 1 ]]; then hdiutil detach "$tmp/mount" >/dev/null 2>&1 || { echo "Unmount $tmp/mount manually" >&2; return; }; fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
quit_running_app() {
  local process_name="$1"
  if ! pgrep -x "$process_name" >/dev/null 2>&1; then return 0; fi
  /usr/bin/osascript -l JavaScript - "$ID" <<'JXA' >/dev/null 2>&1 || true
ObjC.import('AppKit');
function run(a) {
  const apps=$.NSRunningApplication.runningApplicationsWithBundleIdentifier($(a[0]));
  for (let i=0; i<Number(apps.count); i++) apps.objectAtIndex(i).terminate;
}
JXA
  for _ in {1..48}; do
    pgrep -x "$process_name" >/dev/null 2>&1 || return 0
    sleep .25
  done
  pkill -TERM -x "$process_name" 2>/dev/null || true
  for _ in {1..20}; do
    pgrep -x "$process_name" >/dev/null 2>&1 || return 0
    sleep .25
  done
  die "$process_name could not be closed for the update."
}
quit_running_app "${NAME%.app}"
if [[ "$edition" == rust ]]; then quit_running_app open-iptv-pro-tauri; fi
curl -fsSL --retry 3 -H 'Cache-Control: no-cache' "https://api.github.com/repos/$REPO/releases/latest?fresh=$(date +%s)" -o "$tmp/release.json"
if [[ "$edition" == rust ]]; then
  curl -fsSL --retry 3 "https://api.github.com/repos/$REPO/releases?per_page=100" -o "$tmp/release.json"
fi
info=$(/usr/bin/osascript -l JavaScript - "$tmp/release.json" "$arch" "$edition" <<'JXA'
ObjC.import('Foundation');
function run(a){
 const data=JSON.parse(ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(a[0],$.NSUTF8StringEncoding,null)));
 const r=Array.isArray(data)?data.find(r=>!r.draft&&!r.prerelease&&/^v\d+\.\d+\.\d+$/.test(r.tag_name)&&r.assets.some(x=>/^OpenIPTVPro-RustLab-v\d+(\.\d+)+-mac-universal\.dmg$/.test(x.name)&&x.size>0)):data;
 if(!r)throw Error('No published compatible Rust package; see branch CI separately.');
 if(r.draft||r.prerelease||!/^v\d+\.\d+\.\d+$/.test(r.tag_name))throw Error('No Stable release');
 const matches=r.assets.filter(x=>x.size>0&&(a[2]==='rust'?/^OpenIPTVPro-RustLab-v\d+(\.\d+)+-mac-universal\.dmg$/.test(x.name):x.name==='Open-IPTV-Pro-'+r.tag_name.slice(1)+'-mac-'+a[1]+'.dmg'));
 if(matches.length!==1)throw Error('No unique verified Stable installer for this edition. See Releases Latest.');
 const x=matches[0];
 if(!x||!/^sha256:[a-f0-9]{64}$/.test(x.digest||''))throw Error('Verified asset missing');
 return [r.tag_name,x.browser_download_url,x.digest.slice(7)].join('|');
}
JXA
)
IFS='|' read -r tag url sha <<< "$info"
[[ "$url" == "https://github.com/$REPO/releases/download/$tag/"* && "$sha" =~ ^[a-f0-9]{64}$ ]] || die "Unexpected release metadata."
echo "Downloading $tag ($arch)..."
curl -fSL --retry 3 "$url" -o "$tmp/app.dmg"
[[ "$(shasum -a 256 "$tmp/app.dmg" | awk '{print $1}')" == "$sha" ]] || die "SHA-256 mismatch."
hdiutil verify "$tmp/app.dmg"
mkdir "$tmp/mount"
hdiutil attach "$tmp/app.dmg" -readonly -nobrowse -mountpoint "$tmp/mount" >/dev/null
mounted=1
app="$tmp/mount/$NAME"
plist="$app/Contents/Info.plist"
[[ -f "$plist" ]] || die "Missing application bundle."
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$plist")" == "$ID" ]] || die "Bundle identifier mismatch."
if [[ "$edition" == electron ]]; then
 [[ "v$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$plist")" == "$tag" ]] || die "Version mismatch."
else
 exe=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleExecutable' "$plist")
 info=$(/usr/bin/file -b "$app/Contents/MacOS/$exe")
 [[ "$info" == *arm64* && "$info" == *x86_64* ]] || die "Universal architecture mismatch."
fi
codesign --verify --deep --strict "$app" || die "Signature validation failed; installation stopped."
if [[ -e "/Applications/$NAME" || -L "/Applications/$NAME" ]]; then dest=/Applications
elif [[ -e "$HOME/Applications/$NAME" || -L "$HOME/Applications/$NAME" ]]; then dest="$HOME/Applications"
elif [[ -w /Applications ]]; then dest=/Applications
else dest="$HOME/Applications"; mkdir -p "$dest"; fi
[[ -d "$dest" && -w "$dest" ]] || die "Application folder is not writable."
target="$dest/$NAME"
[[ ! -L "$target" ]] || die "Refusing symbolic link."
if [[ -e "$target" ]]; then
 [[ -f "$target/Contents/Info.plist" ]] || die "Unexpected destination."
 [[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$target/Contents/Info.plist")" == "$ID" ]] || die "Refusing to replace unrelated application."
fi
stage=$(mktemp -d "$dest/.oip-install.XXXXXX")
ditto "$app" "$stage/new.app"
codesign --verify --deep --strict "$stage/new.app"
if [[ -e "$target" ]]; then mv "$target" "$stage/previous.app"; fi
mv "$stage/new.app" "$target"
installed=1
echo "Installed $tag: $target"
# Create an app shortcut, never replace an unrelated file or folder.
shortcut="$HOME/Desktop/$NAME"
if [[ -d "$HOME/Desktop" ]]; then
 if [[ -L "$shortcut" && "$(readlink "$shortcut")" == "$target" ]]; then
  echo "Desktop shortcut already exists."
 elif [[ ! -e "$shortcut" && ! -L "$shortcut" ]]; then
  ln -s "$target" "$shortcut" || echo "Desktop shortcut not created."
 else echo "Desktop item exists; left unchanged: $shortcut"; fi
fi
open "$target" || echo "Open the installed app from Finder."
echo "Review required permissions in System Settings > Privacy & Security."
echo "Allow Local Network for Cast and file/folder access when requested."
echo "Full Disk Access, Accessibility and Screen Recording require your approval; grant only if needed."
open 'x-apple.systempreferences:com.apple.preference.security?Privacy' 2>/dev/null || true

