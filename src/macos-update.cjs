'use strict';
const {promises:fs}=require('node:fs');
const {execFile,spawn}=require('node:child_process');
const {promisify}=require('node:util');
const path=require('node:path');
const exec=promisify(execFile);
// Only update the existing installed bundle, never build or clear privacy grants.
// A locally signed update must satisfy the old designated requirement and vice versa.
const prepareScript = String.raw`set -Eeuo pipefail
target="$1"; stage="$2"; dmg="$3"; hash="$4"; version="$5"
die(){ echo "$*" >&2; exit 1; }
plist(){ /usr/libexec/PlistBuddy -c "Print :$2" "$1/Contents/Info.plist"; }
same(){
  local old new
  old="$(/usr/bin/codesign -d -r- "$1" 2>&1 | sed -n 's/^designated => //p')"
  new="$(/usr/bin/codesign -d -r- "$2" 2>&1 | sed -n 's/^designated => //p')"
  [[ -n "$old" && -n "$new" ]] && /usr/bin/codesign --verify --strict -R="$old" "$2" && /usr/bin/codesign --verify --strict -R="$new" "$1"
}
[[ -d "$target" && ! -L "$target" && "$(plist "$target" CFBundleIdentifier)" == org.openiptvpro.desktop ]] || die "Invalid installed bundle."
[[ "$(/usr/bin/shasum -a 256 "$dmg" | awk '{print $1}')" == "$hash" ]] || die "SHA-256 mismatch."
/usr/bin/hdiutil verify "$dmg"
mkdir "$stage/mount"
mounted=0
trap 'if [[ "$mounted" == 1 ]]; then /usr/bin/hdiutil detach "$stage/mount" >/dev/null 2>&1 || true; fi' EXIT
/usr/bin/hdiutil attach "$dmg" -readonly -nobrowse -mountpoint "$stage/mount" >/dev/null
mounted=1
incoming="$stage/mount/Open IPTV Pro.app"
[[ -d "$incoming" && ! -L "$incoming" && "$(plist "$incoming" CFBundleIdentifier)" == org.openiptvpro.desktop && "$(plist "$incoming" CFBundleShortVersionString)" == "$version" ]] || die "Wrong app or version."
/usr/bin/codesign --verify --deep --strict "$target"
/usr/bin/codesign --verify --deep --strict "$incoming"
/usr/bin/ditto "$incoming" "$stage/new.app"
/usr/bin/hdiutil detach "$stage/mount"
mounted=0
if ! same "$target" "$stage/new.app" >/dev/null 2>&1; then
  details="$(/usr/bin/codesign -dv --verbose=4 "$stage/new.app" 2>&1)"
  printf '%s\n' "$details" | grep -Fxq 'Signature=adhoc' || die "Incoming signing identity is incompatible."
  /usr/bin/codesign -d --extract-certificates="$stage/prior-" "$target" >/dev/null 2>&1 || true
  [[ -s "$stage/prior-0" ]] || die "Bản đang dùng ký ad-hoc. Cần chuyển sang chứng chỉ ký cố định một lần trước khi tự cập nhật."
  identity="$(/usr/bin/shasum -a 1 "$stage/prior-0" | awk '{print toupper($1)}')"
  [[ "$identity" =~ ^[A-F0-9]{40}$ ]] || die "Invalid signing certificate."
  /usr/bin/security find-identity -v -p codesigning | awk -v wanted="$identity" '$2==wanted{ok=1} END{exit !ok}' || die "Signing key unavailable."
  # Electron contains nested helpers and frameworks. Preserve their metadata
  # and verify the entire bundle before replacing anything.
  /usr/bin/codesign --force --deep --preserve-metadata=identifier,entitlements,flags,runtime --sign "$identity" "$stage/new.app"
  same "$target" "$stage/new.app" || die "Cannot preserve signing identity."
fi
/usr/bin/codesign --verify --deep --strict "$stage/new.app"
/bin/rm -f -- "$dmg"
`;
const applyScript = String.raw`set -Eeuo pipefail
target="$1"; stage="$2"; pid="$3"
[[ "$stage" == "$(dirname "$target")"/.oip-update.* && -d "$stage/new.app" && ! -L "$stage" ]] || exit 1
ok=0
cleanup(){
 if [[ "$ok" == 1 ]]; then rm -rf -- "$stage"; return; fi
 if [[ -d "$stage/previous.app" ]]; then
   if [[ -e "$target" ]]; then mv "$target" "$stage/failed.app" || true; fi
   if [[ ! -e "$target" ]]; then mv "$stage/previous.app" "$target" || true; fi
 fi
 if [[ -d "$target" ]]; then /usr/bin/open "$target" || true; fi
}
trap cleanup EXIT
for ((i=0;i<150;i++)); do
  if ! kill -0 "$pid" 2>/dev/null; then break; fi
  sleep .2
done
! kill -0 "$pid" 2>/dev/null
# Do not overwrite an independently relaunched copy.
! /usr/bin/pgrep -x "Open IPTV Pro" >/dev/null
/usr/bin/codesign --verify --deep --strict "$stage/new.app"
prior="$(/usr/bin/codesign -d -r- "$target" 2>&1 | sed -n 's/^designated => //p')"
[[ -n "$prior" ]]
/usr/bin/codesign --verify --strict -R="$prior" "$stage/new.app"
mv "$target" "$stage/previous.app"
mv "$stage/new.app" "$target"
/usr/bin/codesign --verify --deep --strict "$target"
/usr/bin/open "$target"
for ((i=0;i<20;i++)); do
 if /usr/bin/pgrep -x "Open IPTV Pro" >/dev/null; then sleep 2; if /usr/bin/pgrep -x "Open IPTV Pro" >/dev/null; then ok=1; exit 0; fi; fi
 sleep .5
done
exit 1
`;
async function prepareMacUpdate({app,downloadedPath,digest,version,execPath=process.execPath}){
 if(!app.isPackaged||!downloadedPath||!/^[0-9a-f]{64}$/.test(digest||'')||!/^\d+\.\d+\.\d+$/.test(version))throw Error('Thiếu bản DMG đã xác minh.');
 const target=path.resolve(path.dirname(execPath),'../..');
 const allowed=['/Applications/Open IPTV Pro.app',path.join(app.getPath('home'),'Applications/Open IPTV Pro.app')];
 if(!allowed.includes(target))throw Error('Cần cài app trong Applications trước khi cập nhật.');
 const stage=await fs.mkdtemp(path.join(path.dirname(target),'.oip-update.'));
 try{
  const helper=path.join(stage,'prepare.sh');
  await fs.writeFile(helper,prepareScript,{mode:0o700});
  await exec('/bin/bash',[helper,target,stage,downloadedPath,digest,version],{timeout:300000,maxBuffer:1024*1024});
  await fs.writeFile(path.join(stage,'apply.sh'),applyScript,{mode:0o700});
  return {stage,target};
 }catch(e){
  // If detach fails, leave the mounted image untouched.
  const {stdout}=await exec('/sbin/mount',[]).catch(()=>({stdout:''}));
  if(!stdout.includes(stage+'/mount'))await fs.rm(stage,{recursive:true,force:true});
  throw Error(String(e.stderr||e.message).slice(-700));
 }
}
async function handoffMacUpdate({stage,target,app}){
 const log=await fs.open(path.join(stage,'apply.log'),'a');
 try{
  const child=spawn('/bin/bash',[path.join(stage,'apply.sh'),target,stage,String(process.pid)],{detached:true,stdio:['ignore',log.fd,log.fd]});
  await new Promise((resolve,reject)=>{child.once('spawn',resolve);child.once('error',reject)});
  child.unref();app.quit();
 }finally{await log.close();}
}
module.exports={prepareMacUpdate,handoffMacUpdate,prepareScript,applyScript};
