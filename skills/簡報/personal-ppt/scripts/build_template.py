#!/usr/bin/env python3
"""個人簡報範本 .pptx 產生器（定稿版，對應 預覽/ 的 12 張圖）。

用法：python scripts/build_template.py（重新產生 assets/template.pptx；平常不用跑，改範本設計時才用）
需要：pip install python-pptx Pillow；Microsoft Edge（只用來把 icon 轉成透明 PNG）

座標一律用「預覽圖的 px（1280 × 720）」寫，內部 × 0.75 換成 pt（960 × 540 pt）。
所有圖形都是原生形狀（LOGO、背景大「丁」是向量，可直接改色），只有 3 個 icon 是 PNG。
中文微軟正黑體、英文與數字 Arial。
"""
import copy
import math
import os
import subprocess
import tempfile
import unicodedata

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Pt

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "assets", "template.pptx"))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

NAVY, BLUE, SKY = "0B2545", "1F6FEB", "6FA5FF"
PANEL, SOFT, LINE = "E6EEFB", "E6EEFB", "D5DEEA"
TEXT, MUTED, RED, WHITE = "334155", "475569", "D92D20", "FFFFFF"
GIANT_LIGHT, GIANT_WHITE_BG, GIANT_DARK = "FFFFFF", "E6EEFB", "16345F"  # 白底頁的大丁用淡藍（2026-12-04 8 主色）
FONT_EA, FONT_LATIN = "微軟正黑體", "Arial"
K = 0.75  # px -> pt

prs = Presentation()
prs.slide_width, prs.slide_height = Pt(960), Pt(540)
BLANK = prs.slide_layouts[6]


def P(v):
    return Pt(v * K)


def rgb(h):
    return RGBColor.from_string(h)


# ---------------- 基本元件 ----------------
def rect(s, x, y, w, h, fill=None, line=None, lw=0.75, radius=None, shape=None):
    kind = shape or (MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE)
    sh = s.shapes.add_shape(kind, P(x), P(y), P(w), P(h))
    if radius and kind == MSO_SHAPE.ROUNDED_RECTANGLE:
        sh.adjustments[0] = min(0.5, radius / min(w, h))
    if fill:
        sh.fill.solid()
        sh.fill.fore_color.rgb = rgb(fill)
    else:
        sh.fill.background()
    if line:
        sh.line.color.rgb = rgb(line)
        sh.line.width = Pt(lw)
    else:
        sh.line.fill.background()
    sh.shadow.inherit = False
    return sh


def oval(s, x, y, d, fill, line=None, lw=0.75):
    sh = rect(s, x, y, d, d, fill=fill, line=line, lw=lw, shape=MSO_SHAPE.OVAL)
    return sh


def set_fonts(run, size, color, bold=False, italic=False):
    f = run.font
    f.size = Pt(size)
    f.bold = bold
    f.italic = italic
    f.color.rgb = rgb(color)
    f.name = FONT_LATIN
    rPr = run._r.get_or_add_rPr()
    latin = rPr.find(qn("a:latin"))
    for tag in ("a:ea", "a:cs"):
        old = rPr.find(qn(tag))
        if old is not None:
            rPr.remove(old)
    ea = etree.SubElement(rPr, qn("a:ea"))
    ea.set("typeface", FONT_EA)
    cs = etree.SubElement(rPr, qn("a:cs"))
    cs.set("typeface", FONT_LATIN)
    latin.addnext(ea)
    ea.addnext(cs)


def r(text, **kw):
    return (text, kw)


def text(s, x, y, w, h, paras, size=16, color=TEXT, bold=False, align="l", anchor="t",
         line=None, after=0, wrap=True, bullet=None, spacing=None):
    """paras：字串或 run 清單（r(...)）的清單；bullet=True 用藍色小方塊。"""
    tb = s.shapes.add_textbox(P(x), P(y), P(w), P(h))
    tf = tb.text_frame
    tf.word_wrap = wrap
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE, "b": MSO_ANCHOR.BOTTOM}[anchor]
    if isinstance(paras, str):
        paras = [paras]
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = {"l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT}[align]
        if line:
            p.line_spacing = line
        p.space_after = Pt(after)
        runs = [r(para)] if isinstance(para, str) else para
        for t, kw in runs:
            run = p.add_run()
            run.text = t
            set_fonts(run, kw.get("size", size), kw.get("color", color), kw.get("bold", bold), kw.get("italic", False))
            if spacing is not None:
                run._r.get_or_add_rPr().set("spc", str(int(spacing * 100)))
            if kw.get("outline"):
                rPr = run._r.get_or_add_rPr()
                for child in list(rPr):
                    if child.tag in (qn("a:solidFill"), qn("a:noFill")):
                        rPr.remove(child)
                ln = etree.Element(qn("a:ln"))
                ln.set("w", str(int(kw["outline"] * 12700)))
                sf = etree.SubElement(ln, qn("a:solidFill"))
                etree.SubElement(sf, qn("a:srgbClr")).set("val", kw.get("color", color))
                rPr.insert(0, ln)
                ln.addnext(etree.Element(qn("a:noFill")))
        if bullet:
            pPr = p._p.get_or_add_pPr()
            pPr.set("marL", str(int(18 * 12700)))
            pPr.set("indent", str(int(-18 * 12700)))
            clr = etree.SubElement(pPr, qn("a:buClr"))
            etree.SubElement(clr, qn("a:srgbClr")).set("val", BLUE)
            etree.SubElement(pPr, qn("a:buSzPct")).set("val", "60000")
            etree.SubElement(pPr, qn("a:buFont")).set("typeface", "Arial")
            etree.SubElement(pPr, qn("a:buChar")).set("char", "■")
    return tb


def tw(txt, size):
    """估計文字寬度（pt）：全形字 = 1 字寬，其他約 0.6 字寬。"""
    return sum(size if unicodedata.east_asian_width(c) in "WF" else size * 0.6 for c in txt)


def freeform(s, pts_px, fill):
    pts = [(int(P(x)), int(P(y))) for x, y in pts_px]
    fb = s.shapes.build_freeform(pts[0][0], pts[0][1], scale=1.0)
    fb.add_line_segments(pts[1:], close=True)
    sh = fb.convert_to_shape()
    sh.fill.solid()
    sh.fill.fore_color.rgb = rgb(fill)
    sh.line.fill.background()
    sh.shadow.inherit = False
    return sh


def arc(cx, cy, rad, a0, a1, n=14):
    return [(cx + rad * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + rad * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def logo(s, x, y, size, ink=NAVY, bevel=BLUE, dot=BLUE, with_dot=True, vb=(0, 0), scale=None, merged=False):
    """「丁.」向量 LOGO。size = 48 單位的邊長（px）；scale 直接指定 px／單位；vb = viewBox 原點。"""
    k = scale or size / 48.0
    T = lambda ux, uy: (x + (ux - vb[0]) * k, y + (uy - vb[1]) * k)
    if merged:   # 背景大「丁」：橫畫與倒角同色，直接畫成一個長方形
        freeform(s, [T(7, 9), T(41, 9), T(41, 15.5), T(7, 15.5)], ink)
    else:
        freeform(s, [T(7, 9), T(34.5, 9), T(41, 15.5), T(7, 15.5)], ink)
        freeform(s, [T(34.5, 9), T(41, 9), T(41, 15.5)], bevel)
    stem = [T(21, 17.5), T(27, 17.5), T(27, 34)]
    stem += [T(*p) for p in arc(19, 34, 8, 0, 90)]
    stem += [T(14, 42), T(14, 36), T(19, 36)]
    stem += [T(*p) for p in arc(19, 34, 2, 90, 0)]
    freeform(s, stem, ink)
    if with_dot:
        dx, dy = T(31.75, 35.75)
        oval(s, dx, dy, 6.5 * k, dot)


def giant(s, fill):
    """背景大「丁」：照名片，右上角被稍微切掉。"""
    logo(s, 660, -75, 0, ink=fill, with_dot=False, vb=(7, 9), scale=760 / 34.0, merged=True)


def bg(s, color):
    f = s.background.fill
    f.solid()
    f.fore_color.rgb = rgb(color)


def footer(s):
    rect(s, 0, 708, 1280, 12, fill=NAVY)
    rect(s, 0, 708, 260, 12, fill=BLUE)
    d = oval(s, 1280 - 7 - 32, 720 - 17 - 32, 32, BLUE)
    tf = d.text_frame
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    run = p.add_run()
    run.text = "1"
    set_fonts(run, 10.5, WHITE, bold=True)
    # 換成會自動更新的頁碼欄位
    rr = run._r
    fld = etree.Element(qn("a:fld"))
    fld.set("id", "{B6F15528-21DE-4FAA-801E-634DDDAF4B2B}")
    fld.set("type", "slidenum")
    fld.append(copy.deepcopy(rr.find(qn("a:rPr"))))
    etree.SubElement(fld, qn("a:t")).text = "‹#›"
    rr.addprevious(fld)
    p._p.remove(rr)


def inner(title):
    s = prs.slides.add_slide(BLANK)
    bg(s, WHITE)
    logo(s, 1280 - 48 - 53, 22, 53)
    text(s, 48, 22, 1000, 56, title, size=28, color=NAVY, bold=True, anchor="b", wrap=False)
    width = (tw(title, 28) / K) + 28 / 2 / K   # 標題長度 + 半個字寬
    rect(s, 48, 90, width, 2, fill=LINE)
    rect(s, 48, 89, 85, 4, fill=NAVY)
    footer(s)
    return s


def banner(s, y, label, body_runs):
    rect(s, 48, y, 1184, 60, fill=SOFT)
    rect(s, 48, y, 5, 60, fill=BLUE)
    text(s, 78, y, 1130, 60, [[r(label, bold=True)] + body_runs], size=16, color=NAVY, anchor="m")


def heading(s, x, y, w, t):
    text(s, x, y, w, 40, t, size=20, color=NAVY, bold=True)
    rect(s, x, y + 46, w, 1.5, fill=LINE)


def make_icons(tmp):
    paths = {
        "target": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
        "brain": '<path d="M12 5a3 3 0 1 0-5.99.13A4 4 0 0 0 4 12a4 4 0 0 0 2.5 3.7A3 3 0 0 0 12 17z"/><path d="M12 5a3 3 0 1 1 5.99.13A4 4 0 0 1 20 12a4 4 0 0 1-2.5 3.7A3 3 0 0 1 12 17z"/><path d="M12 5v14"/>',
        "wrench": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    }
    out = {}
    for name, d in paths.items():
        html = (f'<!DOCTYPE html><meta charset=utf-8><style>html,body{{margin:0;background:transparent}}</style>'
                f'<svg width="192" height="192" viewBox="0 0 24 24" fill="none" stroke="#{BLUE}" stroke-width="2" '
                f'stroke-linecap="round" stroke-linejoin="round">{d}</svg>')
        h = os.path.join(tmp, name + ".html")
        open(h, "w", encoding="utf-8").write(html)
        png = os.path.join(tmp, name + ".png")
        subprocess.run([EDGE, "--headless", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
                        "--window-size=192,192", f"--screenshot={png}", "file:///" + h.replace("\\", "/")],
                       check=True, capture_output=True)
        out[name] = png
    return out


# ---------------- 12 頁 ----------------
def slide_cover():
    s = prs.slides.add_slide(BLANK)
    bg(s, PANEL)
    giant(s, GIANT_LIGHT)
    logo(s, 72, 112, 96)
    title = ["把想法做出來，", "也把方法分享出去"]
    text(s, 72, 215, 900, 170, title, size=36, color=NAVY, bold=True, line=1.3)
    total = tw(title[1], 36) / K + 36 / 2 / K
    rect(s, 76, 390, total * 0.7, 6, fill=NAVY)
    rect(s, 76 + total * 0.7, 390, total * 0.3, 6, fill=BLUE)
    text(s, 76, 420, 900, 40, "AI 工具實作分享 ｜ 副標題範例", size=18, color=MUTED)
    text(s, 76, 580, 600, 70, [[r("報告人", bold=True), r("　丁琮祐")], [r("日　期", bold=True), r("　2026.12.03")]],
         size=14, color=NAVY, line=1.5)
    return s


def slide_agenda():
    s = prs.slides.add_slide(BLANK)
    bg(s, WHITE)
    giant(s, GIANT_WHITE_BG)
    text(s, 48, 22, 1000, 56, "簡報綱要", size=28, color=NAVY, bold=True, anchor="b", wrap=False)
    rect(s, 48, 90, tw("簡報綱要", 28) / K + 28 / 2 / K, 2, fill=LINE)
    rect(s, 48, 89, 85, 4, fill=NAVY)
    items = ["為什麼要做這件事", "核心做法與工具", "實際案例", "成果與下一步"]
    for i, t in enumerate(items):
        y = 150 + i * 70
        text(s, 70, y, 90, 50, f"0{i + 1}", size=24, color=BLUE, bold=True)
        text(s, 160, y, 900, 50, t, size=20, color=NAVY, bold=True)
    footer(s)


def slide_section():
    s = prs.slides.add_slide(BLANK)
    bg(s, NAVY)
    giant(s, GIANT_DARK)
    text(s, 68, 250, 400, 40, "01", size=18, color=SKY, bold=True, spacing=3)
    text(s, 68, 288, 1000, 80, "核心做法與工具", size=36, color=WHITE, bold=True)
    rect(s, 72, 384, 140, 4, fill=SKY)
    text(s, 72, 408, 900, 40, "方法 ｜ 工具 ｜ 流程", size=18, color="C7D8F2")


def slide_bullets():
    s = inner("條列說明頁：標題寫結論")
    heading(s, 48, 122, 640, "重點整理")
    items = [[r("一頁一個重點，每點一行內講完")],
             [r("關鍵數字加粗："), r("約 20 天", bold=True, color=BLUE), r("、"), r("省 60%", bold=True, color=BLUE)],
             [r("風險或需配合的事用"), r("紅色", bold=True, color=RED), r("標出")],
             [r("解釋性的話放講者備忘，不擠在畫面上")]]
    text(s, 48, 190, 640, 300, items, size=16, bullet=True, line=1.25, after=10)
    box = rect(s, 740, 122, 492, 420, fill=SOFT, line=LINE, radius=14)
    text(s, 740, 122, 492, 420, "[照片／截圖佔位]", size=14, color=MUTED, align="c", anchor="m")
    text(s, 740, 548, 492, 24, "（圖說：內容＋來源）", size=11, color=MUTED)


def slide_cards(icons):
    s = inner("圖卡＋icon：流程用圖解不用條列")
    cards = [("target", "定位", "先決定要解決什麼問題"), ("brain", "方法", "選對工具、拆成小步驟"), ("wrench", "實作", "做出來、驗證、再調整")]
    for i, (ic, t, d) in enumerate(cards):
        x = 48 + i * 400
        rect(s, x, 140, 384, 300, fill=PANEL, line=LINE, radius=14)
        rect(s, x + 34, 174, 64, 64, fill=WHITE, line=LINE, radius=16)
        s.shapes.add_picture(icons[ic], P(x + 34 + 15), P(174 + 15), P(34), P(34))
        text(s, x + 34, 262, 320, 50, t, size=22, color=NAVY, bold=True)
        text(s, x + 34, 316, 320, 90, d, size=14, color=TEXT, line=1.3)
        if i < 2:
            c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, P(x + 388), P(290), P(x + 396), P(290))
            c.line.color.rgb = rgb(NAVY)
            c.line.width = Pt(2.25)
            ln = c.line._get_or_add_ln()
            etree.SubElement(ln, qn("a:tailEnd")).set("type", "triangle")
    banner(s, 480, "記住這個", [r("：能畫成圖就不要寫成字。")])


def slide_columns():
    s = inner("對照欄：方案 A 與方案 B")
    cols = [(48, "方案 A｜手動流程", NAVY, [[r("彈性高、可逐步調整")], [r("耗時", bold=True, color=RED), r("，每次約 2 小時")], [r("適合少量或一次性")]]),
            (656, "方案 B｜自動化流程", BLUE, [[r("一次建好、重複使用")], [r("每次約 "), r("10 分鐘", bold=True, color=BLUE)], [r("適合常態、大量")]])]
    for x, head, color, items in cols:
        rect(s, x, 130, 576, 340, fill=PANEL, line=LINE)
        rect(s, x, 130, 576, 62, fill=color)
        text(s, x + 28, 130, 520, 62, head, size=20, color=WHITE, bold=True, anchor="m")
        text(s, x + 28, 222, 520, 230, items, size=16, bullet=True, line=1.25, after=10)
    banner(s, 496, "建議", [r("：先手動驗證，再自動化。")])


def set_cell(cell, txt, size, color, bold, fill, last_row=False):
    cell.text = ""
    p = cell.text_frame.paragraphs[0]
    run = p.add_run()
    run.text = txt
    set_fonts(run, size, color, bold)
    cell.margin_left = cell.margin_right = Pt(16.5)
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    cell.fill.solid()
    cell.fill.fore_color.rgb = rgb(fill)
    tcPr = cell._tc.get_or_add_tcPr()
    for tag, show in (("a:lnL", False), ("a:lnR", False), ("a:lnT", False), ("a:lnB", True)):
        ln = etree.Element(qn(tag))
        if show:
            ln.set("w", "9525")
            sf = etree.SubElement(ln, qn("a:solidFill"))
            etree.SubElement(sf, qn("a:srgbClr")).set("val", LINE)
        else:
            ln.set("w", "0")
            etree.SubElement(ln, qn("a:noFill"))
        tcPr.insert(["a:lnL", "a:lnR", "a:lnT", "a:lnB"].index(tag), ln)


def slide_table():
    s = inner("表格：表頭深藍、首欄淡藍")
    rows = [("工具", "用途", "熟練度"), ("SolidWorks", "機構設計", "4 / 5"), ("KeyShot", "產品渲染", "3 / 5"), ("Claude Code", "自動化與網頁", "3 / 5")]
    gf = s.shapes.add_table(len(rows), 3, P(48), P(130), P(1184), P(56 * len(rows)))
    tbl = gf.table
    tblPr = tbl._tbl.tblPr
    for a in ("firstRow", "bandRow"):
        tblPr.set(a, "0")
    sid = tblPr.find(qn("a:tableStyleId"))
    if sid is not None:
        tblPr.remove(sid)
    for i, w in enumerate((400, 400, 384)):
        tbl.columns[i].width = P(w)
    for ri, row in enumerate(rows):
        tbl.rows[ri].height = P(56)
        for ci, val in enumerate(row):
            if ri == 0:
                set_cell(tbl.cell(ri, ci), val, 16, WHITE, True, NAVY)
            elif ci == 0:
                set_cell(tbl.cell(ri, ci), val, 16, NAVY, True, SOFT)
            else:
                set_cell(tbl.cell(ri, ci), val, 16, TEXT, False, WHITE)


def slide_stats():
    s = inner("數據頁：大數字帶出重點")
    for i, (v, l) in enumerate([("20+", "個專案"), ("60%", "時間節省"), ("4", "個專業領域")]):
        x = 48 + i * 400
        rect(s, x, 130, 384, 200, fill=PANEL, line=LINE, radius=14)
        text(s, x + 34, 150, 320, 90, v, size=54, color=BLUE, bold=True)
        text(s, x + 34, 258, 320, 40, l, size=16, color=NAVY, bold=True)
    text(s, 48, 372, 1100, 120, [[r("示意數字請標註「示意」，資料裡沒有的數字用 [佔位]")], [r("每頁 3～6 點，條列一行內")]],
         size=16, bullet=True, line=1.25, after=10)


def slide_timeline():
    s = inner("時程頁：里程碑")
    rect(s, 100, 262, 1080, 4, fill=LINE)
    for i, (d, l) in enumerate([("2026.09", "起步"), ("2026.10", "原型"), ("2026.11", "測試"), ("2026.12", "上線")]):
        x = 100 + i * 360
        c = BLUE if i < 3 else NAVY
        oval(s, x - 12, 252, 24, WHITE, line=c, lw=2.25)
        oval(s, x - 5, 259, 10, c)
        text(s, x - 80, 200, 160, 36, d, size=16, color=NAVY, bold=True, align="c")
        text(s, x - 80, 300, 160, 36, l, size=16, color=TEXT, bold=True, align="c")
    banner(s, 450, "下一步", [r("："), r("12 月底前", bold=True, color=RED), r("完成上線驗收。")])


def slide_summary():
    s = inner("總結與後續行動")
    heading(s, 48, 122, 560, "總結")
    text(s, 48, 190, 560, 300, [[r("結論一：一句話")], [r("結論二：一句話")], [r("結論三：一句話")]],
         size=16, bullet=True, line=1.25, after=10)
    heading(s, 668, 122, 564, "後續行動")
    for i in (1, 2, 3):
        y = 190 + (i - 1) * 78
        rect(s, 668, y, 564, 64, fill=PANEL, line=LINE, radius=14)
        text(s, 690, y, 40, 64, str(i), size=22, color=BLUE, bold=True, anchor="m")
        text(s, 734, y, 480, 64, [[r("行動標題", bold=True, color=NAVY), r("　一句說明")]], size=16, anchor="m")


def slide_spec():
    s = inner("附：色票與字級規範")
    for i, (n, c) in enumerate([("深藍 主色", NAVY), ("藍 強調", BLUE), ("淡藍 底／資訊框", SOFT), ("線條", LINE), ("重點紅", RED), ("淺藍 輔助", SKY)]):
        x = 48 + i * 172
        rect(s, x, 122, 150, 90, fill=c, line=LINE, radius=12)
        text(s, x, 220, 160, 20, n, size=11, color=NAVY, bold=True)
        text(s, x, 238, 160, 20, "#" + c, size=11, color=MUTED)
    lines = [[r("字級　", bold=True, color=NAVY), r("封面／章節 36　｜　內頁標題 28　｜　內文標題 20　｜　內文 18／16　｜　小字 14　｜　圖說 11（pt）")],
             [r("字型　", bold=True, color=NAVY), r("中文 微軟正黑體　｜　英文與數字 Arial")],
             [r("強調　", bold=True, color=NAVY), r("藍＝重點　", color=BLUE, bold=True), r("深藍＝標題　", color=NAVY, bold=True),
              r("紅＝風險／要求配合（每頁最多 2～3 處）", color=RED, bold=True)],
             [r("元件　", bold=True, color=NAVY), r("圓角卡片、標題下灰線（只比標題長半個字）＋深藍短線、底部深藍＋藍條、藍色圓形頁碼")]]
    text(s, 48, 300, 1184, 200, lines, size=14, line=1.4, after=8)


def slide_thanks():
    s = prs.slides.add_slide(BLANK)
    bg(s, PANEL)
    giant(s, GIANT_LIGHT)
    logo(s, 48, 30, 64)
    size = 127.5   # 170 px
    text(s, 96, 190, 1000, 200, [[r("THANK", size=size, color=NAVY, bold=True, outline=2.25)]], wrap=False)
    text(s, 96, 190 + 1.02 * size / K, 1000, 200, [[r("YOU", size=size, color=NAVY, bold=True)]], wrap=False)
    # 句點：圓形，底緣對齊字基線
    from PIL import ImageFont
    font = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 1000)
    wyou = font.getlength("YOU") / 1000 * size / K
    top_you = 190 + 1.02 * size / K
    base = top_you + 0.905 * size / K
    oval(s, 96 + wyou + 16, base - 30, 30, BLUE)
    text(s, 100, 640, 900, 36, "CONGYOU DING ｜ congyou727.com", size=14, color=MUTED, spacing=1)
    rect(s, 0, 706, 1280, 14, fill=NAVY)
    rect(s, 0, 706, 260, 14, fill=BLUE)
    text(s, 700, 706 - 2 - 18, 1280 - 5 - 700, 18, "Copyright© 2026 CONGYOU DING. All rights reserved.",
         size=9, color=MUTED, align="r", anchor="b")


def main():
    tmp = tempfile.mkdtemp()
    icons = make_icons(tmp)
    slide_cover()
    slide_agenda()
    slide_section()
    slide_bullets()
    slide_cards(icons)
    slide_columns()
    slide_table()
    slide_stats()
    slide_timeline()
    slide_summary()
    slide_spec()
    slide_thanks()
    prs.core_properties.title = "個人簡報範本"
    prs.core_properties.author = "丁琮祐"
    prs.save(OUT)
    print("OK", OUT)


if __name__ == "__main__":
    main()
