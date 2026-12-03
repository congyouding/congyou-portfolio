"""丁點大頭貼渲染用的小伺服器。

在專案資料夾（專案/丁點）提供靜態檔案，並接受渲染頁 POST 回來的 PNG，
存到專案資料夾最上層。只在本機使用（127.0.0.1）。

用法：python 工具/render_server.py [port]   （預設 8770）
然後用瀏覽器開 http://localhost:8770/工具/render_avatar.html
"""
import http.server
import pathlib
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
ALLOWED = {"DOTTI_大頭貼_通用_Threads等_1080.png", "DOTTI_大頭貼_LINE官方帳號_640.png", "DOTTI_3D_履歷用.png",
           "開場動畫/素材/丁點_正面.png", "開場動畫/素材/丁點_眨眼.png", "開場動畫/素材/丁點_轉右.png", "開場動畫/素材/丁點_轉左.png", "開場動畫/素材/丁點_坐姿.png", "開場動畫/素材/丁點_瞇眼.png"}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = q.get("name", [""])[0]
        if name not in ALLOWED:
            self.send_error(400, "name not allowed")
            return
        data = self.rfile.read(int(self.headers["Content-Length"]))
        if not data.startswith(b"\x89PNG"):
            self.send_error(400, "not a png")
            return
        (ROOT / name).write_bytes(data)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(f"saved {name} {len(data)} bytes".encode())


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8770
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
