#!/usr/bin/env python3
"""Adapt only the copied Rust renderer's PiP entry points for Swift/WebKit."""
from pathlib import Path
import sys
root=Path(sys.argv[1])
def replace(name,old,new):
    path=root/name
    s=path.read_text(encoding='utf-8')
    assert s.count(old)==1, f'Unexpected PiP source contract: {name}'
    path.write_text(s.replace(old,new),encoding='utf-8')
replace('index.html','<script src="tauri-bridge.js"></script>','<script src="tauri-bridge.js"></script><script src="swift-pip-adapter.js"></script>')
replace('features.js','async function pictureInPicture(){const video=ctx.player;',
        'async function pictureInPicture(){const video=ctx.player; if(window.OpenIPTVAutoPiP)return window.OpenIPTVAutoPiP.manual();')
replace('auto-pip-v42363.js', 'if(!inPiP())return Promise.resolve(false);',
        'if(window.SwiftPiP)return window.SwiftPiP.exit(video,doc);\n   if(!inPiP())return Promise.resolve(false);')
replace('auto-pip-v42363.js', "if(doc.pictureInPictureEnabled&&typeof video.requestPictureInPicture==='function')",
        "if(window.SwiftPiP)result=window.SwiftPiP.enter(video,doc);\n    else if(doc.pictureInPictureEnabled&&typeof video.requestPictureInPicture==='function')")
