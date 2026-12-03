"""Build social profile images in personal style v2 (navy #0B2545, blue #1F6FEB, panel #F3F6FA).

  社群/大頭貼_淺色.png   1080 x 1080  logo on the pale panel (LinkedIn, GitHub, LINE ...)
  社群/大頭貼_深藍.png   1080 x 1080  reversed logo on navy
  社群/LinkedIn_封面.png 1584 x 396   lockup, role and website; the left quarter stays clear for the round profile photo

Platforms crop avatars to a circle, so the logo sits well inside the centre circle.
No phone number here: these images are public. Reuses the drawing helpers and the Edge renderer in make_images.py.

Usage (from the project folder): python 工具/make_social.py
"""
from make_images import ACCENT, BASE_CSS, BLUE_TEXT, FONTS, HERE, INK, LINE, LOGO, PANEL, giant, render

OUT = HERE.parent / "社群"


def avatar(bg, ink, accent):
    w = 1080
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
html, body {{ margin: 0; width: {w}px; height: {w}px; overflow: hidden; background: {bg}; }}
svg {{ position: absolute; left: 0; top: 0; }}
</style></head><body>
<!-- glyph box 7..41 x 9..42 in the 48 grid; this viewBox centres it with room for a circle crop -->
<svg width="{w}" height="{w}" viewBox="-6 -4.5 60 60" aria-hidden="true">{LOGO.format(ink=ink, accent=accent)}</svg>
</body></html>"""


def linkedin_cover():
    w, h = 1584, 396
    return f"""<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">{FONTS}<style>{BASE_CSS}
html, body {{ width: {w}px; height: {h}px; }}
body {{ background: {PANEL}; }}
.giant {{ position: absolute; }}
.text {{ position: absolute; left: 520px; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; }}
.lockup {{ gap: 28px; }}
.lockup svg {{ margin: -22px 0 -16px -16px; }}
.lockup .text2 {{ display: flex; flex-direction: column; padding-left: 28px; border-left: 2px solid {LINE}; }}
.zh {{ font-size: 64px; letter-spacing: 13px; }}
.en {{ margin-top: 6px; font-size: 27px; letter-spacing: 5.4px; }}
.rule {{ width: 72px; height: 5px; background: {INK}; margin: 28px 0 22px; }}
.role {{ font-size: 30px; letter-spacing: 1.5px; }}
.site {{ margin-top: 12px; font-family: Inter, sans-serif; font-weight: 500; font-size: 24px; color: {BLUE_TEXT}; }}
</style></head><body>
{giant(620, 602, w - 500, -40)}
<div class="text">
  <div class="lockup"><svg width="118" height="118" viewBox="0 0 48 48" aria-hidden="true">{LOGO.format(ink=INK, accent=ACCENT)}</svg>
    <div class="text2"><span class="zh">丁琮祐</span><span class="en">CONGYOU DING</span></div></div>
  <div class="rule"></div>
  <p class="role">機械副工程師 ／ 工業設計</p>
  <p class="site">congyou727.com</p>
</div>
</body></html>"""


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    render(avatar(PANEL, INK, ACCENT), "大頭貼_淺色", 1080, 1080, OUT)
    render(avatar(INK, "#FFFFFF", "#6FA5FF"), "大頭貼_深藍", 1080, 1080, OUT)
    render(linkedin_cover(), "LinkedIn_封面", 1584, 396, OUT)
