"""網站用的品牌圖片（公開，不含手機）。

  site/assets/brand/og.png           1200 x 630  分享預覽圖（貼網址到 LINE、Facebook 時顯示）
  site/assets/brand/logo-square.png  1200 x 1200 搜尋結果用的正方形 LOGO

og.png 照網站首頁封面排（2026-12-02）：淡藍底、白色超大「丁」從右上角出血、左上 LOGO＋CONGYOU、
左邊主視覺大標（第二行藍色螢光筆底線）和一行事實、右邊吉祥物丁點（去背，站在底部深藍條上；不放本人照片、不放名片）、網址在深藍條左側。圖讀 工具/og-dotti.png，
換照片或改大標後重新執行就會更新。個人名片（含手機）在另一個專案 `專案/名片/`。make_social.py 也用這支的繪圖函式。

用法（在專案資料夾）：python 工具/make_images.py
"""
import os
import pathlib
import subprocess

HERE = pathlib.Path(__file__).resolve().parent   # 工具/
ROOT = HERE.parent                                # 專案資料夾
ASSETS = ROOT / "site" / "assets" / "brand"
EDGE = os.environ.get("EDGE", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")  # 其他電腦可用環境變數 EDGE 指到 Chrome
INK, ACCENT, PANEL, LINE, TEXT = "#0B2545", "#1F6FEB", "#E6EEFB", "#D5DEEA", "#334155"
BLUE_TEXT = INK  # 2026-12-04 個人風格 8 主色：淺底上的藍色小字用深藍（原 #1F5BC4 已拿掉）
HERO_BG = "#E6EEFB"  # 首頁頁首的淡藍底（2026-12-04 起），分享預覽圖跟著用

LOGO_BASE = (
    '<path d="M7 9h27.5l6.5 6.5H7z" fill="{ink}"/>'
    '<path d="M34.5 9H41v6.5z" fill="{accent}"/>'
    '<path d="M21 17.5h6V34a8 8 0 0 1-8 8h-5v-6h5a2 2 0 0 0 2-2z" fill="{ink}"/>'
)
# 丁點（2026-12）：右下角加一顆和直畫同寬的圓點；背景的淡色大 LOGO 仍用 LOGO_BASE（不加點）
LOGO = LOGO_BASE + '<rect x="31.75" y="35.75" width="6.5" height="6.5" rx="3.25" fill="{accent}"/>'
FONTS = (
    '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@500;700;900'
    '&family=Inter:wght@500;600&family=Space+Grotesk:wght@400;700&display=swap" rel="stylesheet">'
)


def logo(size, ink=INK, accent=ACCENT):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 48 48" aria-hidden="true">{LOGO.format(ink=ink, accent=accent)}</svg>'


BASE_CSS = f"""
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; overflow: hidden; }}
body {{ position: relative; background: #fff; color: {INK}; font-family: "Noto Sans TC", sans-serif; }}
.lockup {{ display: flex; align-items: center; }}
.lockup .text {{ display: flex; flex-direction: column; border-left: solid {LINE}; }}
.zh {{ font-weight: 900; line-height: 1.2; }}
.en {{ font-family: "Space Grotesk", sans-serif; font-weight: 400; color: {BLUE_TEXT}; line-height: 1.2; }}
.role {{ margin: 0; font-weight: 700; color: {BLUE_TEXT}; }}
.contacts {{ list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }}
.contacts li {{ display: flex; align-items: center; gap: 0.6em; font-family: Inter, "Noto Sans TC", sans-serif; font-weight: 500; color: {TEXT}; }}
.contacts svg {{ flex-shrink: 0; }}
.qrbox {{ background: #fff; display: flex; flex-direction: column; align-items: center; }}
.qrbox svg {{ display: block; }}
.qrcap {{ font-weight: 700; color: {INK}; }}
.base {{ position: absolute; left: 0; right: 0; bottom: 0; background: {LINE}; }}
.mark {{ position: absolute; bottom: 0; background: {INK}; }}
"""


def giant(w, h, x, y):
    # direction A as approved: the logo blown up, bleeding off the top right; white on the pale-blue panel (2026-12-04, same as og.png)
    return (
        f'<svg class="giant" style="left:{x}px;top:{y}px" width="{w}" height="{h}" viewBox="7 9 34 33" aria-hidden="true">'
        + LOGO_BASE.format(ink="#FFFFFF", accent="#FFFFFF")  # chamfer white too: it only shows as a sliver at the edge
        + "</svg>"
    )


# 首頁封面的文字（和 site/index.html 的主視覺一致；網站改了這裡也要改）
HEADLINE = ("把想法做出來，", "也把方法分享出去。")
FACTS = ("工業設計與機械背景", "14 個 AI 技能", "持續更新")
PHOTO = HERE / "og-dotti.png"   # 丁點（3D 正面渲染、眨眼、往右傾 10°，裁到只露頭和手；做法見 README）


def hero_card(w=1200, h=630):
    """Link preview built like the home page cover: text on the left, cut-out portrait standing on the bottom band (no photo frame)."""
    facts = '<i>・</i>'.join(f"<span>{t}</span>" for t in FACTS)
    band = 76
    ph = 480
    return f"""<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">{FONTS}<style>{BASE_CSS}
html, body {{ width: {w}px; height: {h}px; }}
body {{ background: {HERO_BG}; }}
.giant {{ position: absolute; }}
.brand {{ position: absolute; left: 64px; top: 46px; display: flex; align-items: flex-end; gap: 14px; }}
.brand b {{ font-family: "Space Grotesk", sans-serif; font-weight: 700; font-size: 21px; letter-spacing: 0.22em; line-height: 1;
  margin-bottom: calc(48px * 5.75 / 48 - 0.1875em); color: {INK}; }}
.text {{ position: absolute; left: 64px; top: 176px; width: 700px; }}
h1 {{ margin: 0; font-family: "Noto Sans TC", sans-serif; font-weight: 900; font-size: 52px; line-height: 1.32; white-space: nowrap; letter-spacing: 0.02em; color: {INK}; }}
h1 .hl {{ background: linear-gradient(transparent 64%, rgba(31,111,235,.26) 64%); padding: 0 .04em; }}
.facts {{ margin: 34px 0 0; font-family: "Space Grotesk", "Noto Sans TC", sans-serif; font-weight: 700; font-size: 22px; color: {INK}; }}
.facts i {{ font-style: normal; color: {ACCENT}; margin: 0 8px; }}
.band {{ position: absolute; left: 0; right: 0; bottom: 0; height: {band}px; background: {INK}; }}
.band .url {{ position: absolute; left: 64px; top: 0; height: {band}px; display: flex; align-items: center; font-family: "Space Grotesk", sans-serif; font-weight: 700; font-size: 26px; letter-spacing: .04em; color: #fff; }}
.photo {{ position: absolute; right: 70px; bottom: {band}px; height: {ph}px; width: auto; }}
</style></head><body>
<svg class="giant" style="left:{w - 470}px;top:-80px" width="600" height="582" viewBox="7 9 34 33" aria-hidden="true">{LOGO_BASE.format(ink="#FFFFFF", accent="#FFFFFF")}</svg>
<div class="brand">{logo(48)}<b>CONGYOU</b></div>
<div class="text"><h1>{HEADLINE[0]}<br><span class="hl">{HEADLINE[1]}</span></h1><p class="facts">{facts}</p></div>
<img class="photo" src="{PHOTO.as_uri()}" alt="">
<div class="band"><span class="url">congyou727.com</span></div>
</body></html>"""


def render(html, name, w, h, folder=ASSETS, transparent=False):
    src = HERE / f"_{name}.html"
    src.write_text(html, encoding="utf-8")
    out = folder / f"{name}.png"
    subprocess.run(
        [EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--window-size={w},{h}",
         "--virtual-time-budget=10000", f"--screenshot={out}", src.as_uri()]
        + (["--default-background-color=00000000"] if transparent else []),
        check=True, timeout=120, capture_output=True,
    )
    src.unlink()
    print(name, "->", out.relative_to(ROOT))


def square_logo(s=1200):
    # the logo centred on the pale panel with the same margins as before (bar about 45% of the width)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;width:{s}px;height:{s}px;background:{PANEL};overflow:hidden}}svg{{position:absolute;left:0;top:0}}</style></head><body>
<svg width="{s}" height="{s}" viewBox="-13.9 -12.3 75.9 75.9" aria-hidden="true">{LOGO.format(ink=INK, accent=ACCENT)}</svg></body></html>"""


if __name__ == "__main__":
    ASSETS.mkdir(parents=True, exist_ok=True)
    render(hero_card(), "og", 1200, 630)
    render(square_logo(), "logo-square", 1200, 1200)
