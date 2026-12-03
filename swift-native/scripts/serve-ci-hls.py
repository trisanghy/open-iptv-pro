#!/usr/bin/env python3
"""CI-only loopback static HLS fixture, no user data or external access."""
import functools
import http.server
import pathlib
import sys
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".m3u8": "application/vnd.apple.mpegurl", ".ts": "video/mp2t"}
root = pathlib.Path(sys.argv[1]).resolve()
with http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler,directory=str(root))) as server:
    pathlib.Path(sys.argv[2]).write_text(f"http://127.0.0.1:{server.server_port}/live.m3u8")
    server.serve_forever()
