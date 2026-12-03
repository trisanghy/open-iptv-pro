#!/usr/bin/env python3
"""Write-once native build evidence; reject unrelated or unverified downloads."""
import os,json,shutil,datetime,re,hashlib
from pathlib import Path
root=Path('docs/swift-changelog')
run=os.environ['GITHUB_RUN_ID']; attempt=os.environ['GITHUB_RUN_ATTEMPT']; sha=os.environ['GITHUB_SHA']
assert re.fullmatch(r'\d+',run) and re.fullmatch(r'\d+',attempt) and re.fullmatch(r'[a-f0-9]{40}',sha)
key=f'{run}-{attempt}'
path=root/'builds'/f'{key}.json'
if path.exists():
    print('Immutable evidence already exists:',path)
    raise SystemExit(0)
evidence=Path('swift-capture')
when=datetime.datetime.now(datetime.timezone.utc).isoformat()
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def archive(src,rel):
    dest=root/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    if dest.exists():
        assert digest(dest)==digest(src), f'Immutable archive conflict: {rel}'
    else:
        with dest.open('xb') as out, src.open('rb') as inp: shutil.copyfileobj(inp,out)
    return dest
base='https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/'
note='Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.'
status=evidence/'status.txt'
if status.exists(): note=status.read_text(encoding='utf-8').strip()
images=[]
png=evidence/'home-real.png'
if png.exists() and (evidence/'source-sha.txt').exists() and (evidence/'source-sha.txt').read_text().strip()==sha:
    if png.read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a'):
        rel=f'screenshots/{key}/home-real.png'
        archive(png,rel)
        stamp=(evidence/'captured-at.txt').read_text().strip() if (evidence/'captured-at.txt').exists() else when
        method=(evidence/'method.txt').read_text().strip() if (evidence/'method.txt').exists() else 'WindowServer'
        images.append({'path':rel,'sha256':digest(png),'caption':f'Cửa sổ chính · {method} · macOS Apple Silicon CI · {sha[:12]} · {stamp}'})
settings=evidence/'settings-real.png'
if settings.exists() and (evidence/'source-sha.txt').exists() and (evidence/'source-sha.txt').read_text().strip()==sha and settings.read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a'):
    rel=f'screenshots/{key}/settings-real.png'
    archive(settings,rel)
    images.append({'path':rel,'sha256':digest(settings),'caption':f'Cài đặt · WKWebView snapshot · macOS Apple Silicon CI · {sha[:12]}'})
build=os.environ.get('BUILD_RESULT','unknown');publish=os.environ.get('PUBLISH_RESULT','unknown')
row={'kind':'build','version':'CI '+run,'date':when,'sha':sha,'title':'Build native và bằng chứng giao diện','status':f'Build {build} · công bố {publish}','changes':['Bản ghi bất biến theo workflow run và attempt.'],'tests':[f'Native job: {build}; bước công bố: {publish}.'],'gaps':['Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.'],'images':images,'imageNote':note,'ci':f'https://github.com/trisanghy/open-iptv-pro/actions/runs/{run}'}
# Preserve actual feature smoke results and screenshots even when tests fail.
if (evidence/'source-sha.txt').exists() and (evidence/'source-sha.txt').read_text().strip()==sha:
    smoke=evidence/'functional-smoke.json'
    if smoke.is_file():
        report=json.loads(smoke.read_text())
        rel=f'screenshots/{key}/functional-smoke.json'
        archive(smoke,rel)
        row['functionalSmoke']=base+rel
        row['tests'].extend(f"{t.get('test','unknown')}: {'PASS' if t.get('pass') is True else 'FAIL'}" for t in report.get('tests',[]))
        if report.get('passed') is not True:
            row['gaps'].append('Kiểm thử Discovery/Timeshift native chưa đạt; xem functional-smoke.json.')
        for filename,caption in [('discovery-real.png','Smart Discovery'),('timeshift-real.png','Timeshift')]:
            extra=evidence/filename
            if extra.is_file() and extra.read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a'):
                rel=f'screenshots/{key}/{filename}'
                archive(extra,rel)
                images.append({'path':rel,'sha256':digest(extra),'caption':f'{caption} · WKWebView snapshot · macOS CI · {sha[:12]} (kết quả trong smoke log)'})
if build=='success':
    files=Path('swift-versioned-dmg')
    def one(name):
        found=list(files.rglob(name))
        assert len(found)==1,f'Expected exactly one {name}'
        return found[0]
    try:
        dmg=one('OpenIPTVPro-SwiftLab-mac-arm64.dmg')
        checksum=one('SHA256SUMS-SWIFT.txt')
        qa=one('QA20-ROUNDS.tsv')
        parts=checksum.read_text().strip().split()
        assert len(parts)==2 and parts[1]==dmg.name and parts[0]==digest(dmg),'DMG checksum mismatch'
        lines=qa.read_text().splitlines()
        assert lines[0]=='round\tstatus\tsha' and len(lines)==21
        assert all(line.split('\t')==[str(i),'pass',sha] for i,line in enumerate(lines[1:],1)),'Wrong QA revision'
        for src in (dmg,checksum,qa):
            archive(src,f'artifacts/{key}/{src.name}')
        row.update(dmg=base+f'artifacts/{key}/{dmg.name}',dmgSha256=parts[0],checksum=base+f'artifacts/{key}/{checksum.name}',qa=base+f'artifacts/{key}/{qa.name}')
    except (AssertionError,OSError,IndexError) as exc:
        row['gaps'].append(f'Không lưu DMG phiên bản: {exc}')
row['complete']=bool(images and row.get('dmg') and build=='success')
if not row['complete']:
    row['status']+=' · thiếu bằng chứng'
    row['gaps'].append('Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.')
path.parent.mkdir(parents=True,exist_ok=True)
with path.open('x',encoding='utf-8') as f: f.write(json.dumps(row,ensure_ascii=False,indent=2)+'\n')
