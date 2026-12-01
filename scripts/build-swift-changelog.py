#!/usr/bin/env python3
"""Generate an offline HTML changelog and GitHub-readable archive; never synthesize images."""
from pathlib import Path
import json, re
root = Path(__file__).resolve().parents[1] / 'docs/swift-changelog'
entries=[]
for kind in ('rounds','builds'):
    for f in sorted((root/kind).glob('*.json')):
        row=json.loads(f.read_text(encoding='utf-8'))
        assert row['kind']==('round' if kind=='rounds' else 'build'), f
        assert row.get('title') and row.get('date') and row.get('status'), f
        assert re.fullmatch('[a-f0-9]{40}',row['sha']), f
        for im in row.get('images',[]):
            p=Path(im['path'])
            assert p.parts[0]=='screenshots' and '..' not in p.parts and p.suffix=='.png', f
            data=(root/p).read_bytes()
            assert data[:8]==bytes.fromhex('89504e470d0a1a0a'), f
            assert im.get('caption'), f
        entries.append(row)
entries.sort(key=lambda x:x['date'],reverse=True)
(root/'catalog.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
payload=json.dumps(entries,ensure_ascii=False).replace('<','\\u003c')
template=(root/'template.html').read_text(encoding='utf-8')
assert template.count('__CATALOG__')==1
(root/'index.html').write_text(template.replace('__CATALOG__',payload),encoding='utf-8')
md=['# Swift Lab · Nhật ký phát triển','','[Trang HTML tương tác](index.html) · [Đối chiếu Rust](../../swift-native/docs/PARITY_20_AREAS.md) · [DMG công bố mới nhất](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/swift-native/releases/OpenIPTVPro-SwiftLab-mac-arm64.dmg)','','Mỗi bản ghi giữ nguyên revision. Build thành công không đồng nghĩa tương đương Rust 100%. Thiếu ảnh = chưa xác minh GUI.','']
for x in entries:
    md += ['## '+x.get('version','CI')+' — '+x['title'],'',x['date']+' · **'+x['status']+'**','', '[Commit '+x['sha'][:8]+'](https://github.com/trisanghy/open-iptv-pro/commit/'+x['sha']+')'+(' · [CI]('+x['ci']+')' if x.get('ci') else '')+(' · [DMG]('+x['dmg']+')' if x.get('dmg') else ''),'']
    for key,label in [('changes','Thay đổi'),('tests','Kiểm thử'),('gaps','Còn thiếu')]:
        if x.get(key):
            md += ['**'+label+'**','']+['- '+str(i) for i in x[key]]+['']
    if x.get('images'):
        for im in x['images']:
            md += ['!['+im['caption']+']('+im['path']+')','']
    if x.get('imageNote') or not x.get('images'):
        md += ['*'+x.get('imageNote','Chưa có ảnh đúng revision.')+'*','']
md += ['---','','### Quy trình cập nhật','',
'Thêm một JSON mới vào rounds/ theo ví dụ có sẵn (kind, version, date ISO UTC, sha, title, status, changes, tests, gaps, images, imageNote, ci, dmg tùy chọn). CI tự thêm builds/; không sửa/xóa vòng cũ. Mỗi ảnh phải là PNG thật, đúng revision, đặt trong screenshots/; ghi nguồn chụp, màn hình và thời điểm vào caption. Chạy `python3 scripts/build-swift-changelog.py` từ gốc repo.','']
(root/'README.md').write_text('\n'.join(md),encoding='utf-8')
print(f'{len(entries)} records; {sum(len(x.get("images",[])) for x in entries)} screenshot references')
