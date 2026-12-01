#!/usr/bin/env python3
"""Preserve immutable CI evidence and rebuild the Swift changelog."""
import os,json,shutil,datetime,re
from pathlib import Path
root=Path('docs/swift-changelog')
run=os.environ['GITHUB_RUN_ID']; attempt=os.environ['GITHUB_RUN_ATTEMPT']; sha=os.environ['GITHUB_SHA']
assert re.fullmatch(r'\d+',run) and re.fullmatch(r'\d+',attempt) and re.fullmatch(r'[a-f0-9]{40}',sha)
evidence=Path('swift-capture')
when=datetime.datetime.now(datetime.timezone.utc).isoformat()
note='Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.'
status=evidence/'status.txt'
if status.exists():note=status.read_text(encoding='utf-8').strip()
images=[]
png=evidence/'home-real.png'
if png.exists() and (evidence/'source-sha.txt').exists() and (evidence/'source-sha.txt').read_text().strip()==sha:
    if png.read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a'):
        rel=f'screenshots/{run}-{attempt}/home-real.png'
        dest=root/rel;dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(png,dest)
        stamp=(evidence/'captured-at.txt').read_text().strip() if (evidence/'captured-at.txt').exists() else when
        images.append({'path':rel,'caption':f'Cửa sổ chính · macOS Apple Silicon CI · {sha[:12]} · {stamp}'})
build=os.environ.get('BUILD_RESULT','unknown');publish=os.environ.get('PUBLISH_RESULT','unknown')
row={'kind':'build','version':'CI '+run,'date':when,'sha':sha,'title':'Build native và bằng chứng giao diện','status':f'Build {build} · công bố {publish}','changes':['Bản ghi kết quả pipeline; xem vòng phát triển tương ứng theo commit.'],'tests':[f'Native job: {build}; bước công bố: {publish}. Xem log CI để biết chi tiết số test.'],'gaps':['Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.'],'images':images,'imageNote':note,'ci':f'https://github.com/trisanghy/open-iptv-pro/actions/runs/{run}'}
(root/'builds').mkdir(parents=True,exist_ok=True)
path=root/'builds'/f'{run}-{attempt}.json'
if not path.exists():path.write_text(json.dumps(row,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
