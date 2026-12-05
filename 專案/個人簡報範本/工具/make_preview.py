#!/usr/bin/env python3
"""個人簡報範本預覽圖產生器：每頁一個 HTML，用 Edge headless 截成 1280x720 PNG，再拼一張總覽。
用法（在專案資料夾執行）：python 工具/make_preview.py
"""
import os
import subprocess
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "預覽"))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

NAVY, BLUE, SKY = "#0B2545", "#1F6FEB", "#6FA5FF"
PANEL, SOFT, LINE = "#E6EEFB", "#E6EEFB", "#D5DEEA"
TEXT, MUTED, RED = "#334155", "#475569", "#D92D20"

def logo(fill=NAVY, bevel=BLUE, dot=BLUE, size=48):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 48 48"><path d="M7 9h27.5l6.5 6.5H7z" fill="{fill}"/>'
            f'<path d="M34.5 9H41v6.5z" fill="{bevel}"/>'
            f'<path d="M21 17.5h6V34a8 8 0 0 1-8 8h-5v-6h5a2 2 0 0 0 2-2z" fill="{fill}"/>'
            f'<rect x="31.75" y="35.75" width="6.5" height="6.5" rx="3.25" fill="{dot}"/></svg>')

def logo_base(fill, bevel, size):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 48 48"><path d="M7 9h27.5l6.5 6.5H7z" fill="{fill}"/>'
            f'<path d="M34.5 9H41v6.5z" fill="{bevel}"/>'
            f'<path d="M21 17.5h6V34a8 8 0 0 1-8 8h-5v-6h5a2 2 0 0 0 2-2z" fill="{fill}"/></svg>')

def mark(light=False):
    return f'<div class="mark">{logo("#fff", SKY, SKY, 53) if light else logo(size=53)}</div>'

ICONS = {
    "target": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    "brain": '<path d="M12 5a3 3 0 1 0-5.99.13A4 4 0 0 0 4 12a4 4 0 0 0 2.5 3.7A3 3 0 0 0 12 17z"/><path d="M12 5a3 3 0 1 1 5.99.13A4 4 0 0 1 20 12a4 4 0 0 1-2.5 3.7A3 3 0 0 1 12 17z"/><path d="M12 5v14"/>',
    "wrench": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    "check": '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    "list": '<path d="M9 6h12M9 12h12M9 18h12"/><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
}
def icon(name, size=28, color=BLUE):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>')

CSS = f"""
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:1280px;height:720px;overflow:hidden}}
body{{font-family:Arial,"Microsoft JhengHei",sans-serif;color:{TEXT};background:#fff}}
.s{{position:relative;width:1280px;height:720px;overflow:hidden;background:#fff}}
.mark{{position:absolute;right:48px;top:22px;display:flex;align-items:center;gap:12px}}
.title{{position:absolute;left:48px;top:22px;width:1000px;height:56px;font-size:37px;font-weight:800;color:{NAVY};display:flex;align-items:flex-end}}
.rule{{position:absolute;left:48px;top:90px;width:400px;height:2px;background:{LINE}}}
.rule:before{{content:"";position:absolute;left:0;top:-1px;width:85px;height:4px;background:{NAVY}}}
.foot{{position:absolute;right:0;bottom:0;width:322px;height:26px;background:{NAVY}}}
.foot b{{position:absolute;right:0;top:-8px;width:44px;height:34px;background:{BLUE};color:#fff;font:700 15px/38px Arial,"Microsoft JhengHei",sans-serif;text-align:center}}
.foot span{{position:absolute;left:16px;top:0;font:500 11px/26px Arial,sans-serif;color:#9FB6D9;letter-spacing:.04em}}
.card{{background:{PANEL};border:1px solid {LINE};border-radius:14px}}
.pill{{display:inline-block;padding:4px 14px;border-radius:99px;border:1px solid {BLUE};color:{BLUE};font-size:15px;font-weight:700}}
.num{{font-family:Arial,"Microsoft JhengHei",sans-serif}}
.red{{color:{RED};font-weight:800}} .b{{color:{BLUE};font-weight:800}} .n{{color:{NAVY};font-weight:800}}
ul.bl{{list-style:none}} ul.bl li{{position:relative;padding-left:26px;font-size:21px;line-height:1.5;margin-bottom:14px}}
ul.bl li:before{{content:"";position:absolute;left:2px;top:.62em;width:9px;height:9px;background:{BLUE};border-radius:2px}}
.banner{{position:absolute;left:48px;right:48px;height:60px;background:{SOFT};border-left:5px solid {BLUE};border-radius:0 10px 10px 0;
  display:flex;align-items:center;padding:0 24px;font-size:21px;color:{NAVY}}}
"""

COPY = "Copyright© 2026 CONGYOU DING. All rights reserved."
RULE_JS = ("<script>var t=document.querySelector('.title span');var r=document.querySelector('.rule');"
           "if(t&&r){r.style.width=(t.getBoundingClientRect().width+19)+'px';}</script>")

def foot(n, style="D"):
    # 整條底邊（深藍＋藍段）；頁碼是藍色圓，靠右離邊 5px、在底邊上方 2px
    return (f'<div style="position:absolute;left:0;right:0;bottom:0;height:12px;background:{NAVY}">'
            f'<i style="position:absolute;left:0;top:0;width:260px;height:12px;background:{BLUE}"></i></div>'
            f'<b style="position:absolute;right:7px;bottom:17px;width:32px;height:32px;border-radius:50%;background:{BLUE};'
            f'color:#fff;font:700 14px/32px Arial,sans-serif;text-align:center">{n}</b>')

def frame(title, n, body, note="", fs="D"):
    return (f'<div class="s">{mark()}<div class="title"><span>{title}</span></div><div class="rule"></div>{body}'
            f'{note and f"""<div style="position:absolute;left:48px;bottom:44px;font-size:14px;color:{MUTED}">{note}</div>"""}'
            f'{foot(n, fs)}{RULE_JS}</div>')

GIANT = lambda fill: (f'<div style="position:absolute;left:660px;top:-75px">'
                      f'<svg width="760" height="737" viewBox="7 9 34 33">'
                      f'<path d="M7 9h27.5l6.5 6.5H7z" fill="{fill}"/><path d="M34.5 9H41v6.5z" fill="{fill}"/>'
                      f'<path d="M21 17.5h6V34a8 8 0 0 1-8 8h-5v-6h5a2 2 0 0 0 2-2z" fill="{fill}"/></svg></div>')

def thanks(v):
    sub = f'<div style="font-size:21px;color:{MUTED};letter-spacing:.06em">CONGYOU DING ｜ congyou727.com</div>'
    bar = (f'<div style="position:absolute;left:0;bottom:0;width:1280px;height:14px;background:{NAVY}"></div>'
           f'<div style="position:absolute;left:0;bottom:0;width:260px;height:14px;background:{BLUE}"></div>'
           f'<div style="position:absolute;right:5px;bottom:16px;font:500 12px Arial;color:{MUTED}">{COPY}</div>')
    base = (f'<div class="s" style="background:{PANEL}">{GIANT("#FFFFFF")}'
            f'<div style="position:absolute;left:48px;top:30px">{logo(size=64)}</div>{bar}')
    if v == "A":   # 句點款：粗體大寫，結尾接丁的藍點
        body = (f'<div style="position:absolute;left:96px;top:250px"><div style="font:700 130px/1 Arial;color:{NAVY};letter-spacing:-.01em;display:flex;align-items:flex-end">'
                f'THANK YOU<i style="display:block;width:26px;height:26px;border-radius:50%;background:{BLUE};margin:0 0 12px 14px"></i></div>'
                f'<div style="margin:34px 0 0 6px">{sub}</div></div>')
    elif v == "B":  # 雙色款：兩行、深藍＋藍，下方雙色線
        body = (f'<div style="position:absolute;left:96px;top:200px"><div style="font:700 150px/1.05 Arial;color:{NAVY}">Thank</div>'
                f'<div style="font:700 150px/1.05 Arial;color:{BLUE}">you.</div>'
                f'<div style="display:flex;margin:30px 0 24px 6px"><i style="width:240px;height:6px;background:{NAVY}"></i><i style="width:100px;height:6px;background:{BLUE}"></i></div>'
                f'<div style="margin-left:6px">{sub}</div></div>')
    elif v == "C":  # 描邊款：空心大字
        body = (f'<div style="position:absolute;left:96px;top:190px"><div style="font:700 170px/1.02 Arial;color:transparent;-webkit-text-stroke:3px {NAVY}">THANK</div>'
                f'<div style="font:700 170px/1.02 Arial;color:{NAVY}">YOU<i style="display:inline-block;width:30px;height:30px;border-radius:50%;background:{BLUE};margin-left:16px"></i></div>'
                f'<div style="margin:30px 0 0 6px">{sub}</div></div>')
    else:           # D：中英並列，置中
        body = (f'<div style="position:absolute;left:0;top:240px;width:1280px;text-align:center">'
                f'<div style="font:800 110px/1.2 \'Microsoft JhengHei\',Arial;color:{NAVY}">謝謝聆聽</div>'
                f'<div style="font:700 30px Arial;color:{BLUE};letter-spacing:.5em;margin:6px 0 34px .5em">THANK YOU</div>{sub}</div>')
    return base + body + '</div>'

def slides():
    S = []
    # 1 封面
    S.append(f'''<div class="s" style="background:{PANEL}">
      {GIANT("#FFFFFF")}
      <div style="position:absolute;left:72px;top:112px">{logo(size=96)}</div>
      <div style="position:absolute;left:72px;top:240px;width:820px;font-size:48px;line-height:1.3;font-weight:800;color:{NAVY}">把想法做出來，<br>也把方法分享出去</div>
      <div style="position:absolute;left:76px;top:412px;width:300px;height:6px;background:{NAVY}"></div>
      <div style="position:absolute;left:376px;top:412px;width:120px;height:6px;background:{BLUE}"></div>
      <div style="position:absolute;left:76px;top:442px;font-size:24px;color:{MUTED}">AI 工具實作分享 ｜ 副標題範例</div>
      <div style="position:absolute;left:76px;top:590px;font-size:18px;line-height:1.9;color:{NAVY}"><b>報告人</b>　丁琮祐<br><b>日　期</b>　2026.12.03</div>
    </div>''')
    # 2 綱要
    items = ["為什麼要做這件事", "核心做法與工具", "實際案例", "成果與下一步"]
    li = "".join(f'<div style="display:flex;align-items:baseline;gap:18px;margin-bottom:26px"><b style="font-size:34px;color:{BLUE};width:70px">0{i+1}</b><b style="font-size:30px;color:{NAVY}">{t}</b></div>' for i, t in enumerate(items))
    S.append(f'''<div class="s">{GIANT("#E6EEFB")}
      <div class="title"><span>簡報綱要</span></div><div class="rule"></div>
      <div style="position:absolute;left:70px;top:150px">{li}</div>
      {foot(2)}{RULE_JS}</div>''')
    # 3 章節（不放 LOGO，只有背景大丁）
    S.append(f'''<div class="s" style="background:{NAVY}">
      {GIANT("#16345F")}
      <div style="position:absolute;left:68px;top:250px;font:700 24px Arial;color:{SKY};letter-spacing:.2em">01</div>
      <div style="position:absolute;left:68px;top:292px;font-size:48px;font-weight:800;color:#fff">核心做法與工具</div>
      <div style="position:absolute;left:72px;top:384px;width:140px;height:4px;background:{SKY}"></div>
      <div style="position:absolute;left:72px;top:408px;font-size:24px;color:#C7D8F2">方法 ｜ 工具 ｜ 流程</div>
    </div>''')
    # 4 條列＋圖
    S.append(frame("條列說明頁：標題寫結論", 4, f'''
      <div style="position:absolute;left:48px;top:122px;width:640px">
        <div style="font-size:27px;font-weight:800;color:{NAVY};padding-bottom:10px;border-bottom:1px solid {LINE};margin-bottom:22px">重點整理</div>
        <ul class="bl"><li>一頁一個重點，每點一行內講完</li><li>關鍵數字加粗：<span class="b">約 20 天</span>、<span class="b">省 60%</span></li><li>風險或需配合的事用<span class="red">紅色</span>標出</li><li>解釋性的話放講者備忘，不擠在畫面上</li></ul></div>
      <div style="position:absolute;left:740px;top:122px;width:492px;height:420px;border-radius:14px;background:{SOFT};border:1px solid {LINE};display:flex;align-items:center;justify-content:center;color:{MUTED};font-size:19px">[照片／截圖佔位]</div>
      <div style="position:absolute;left:740px;top:548px;font-size:14px;color:{MUTED}">（圖說：內容＋來源）</div>'''))
    # 5 三卡片圖解
    cards = [("target", "定位", "先決定要解決什麼問題"), ("brain", "方法", "選對工具、拆成小步驟"), ("wrench", "實作", "做出來、驗證、再調整")]
    cx = ""
    for i, (ic, t, d) in enumerate(cards):
        x = 48 + i * 400
        cx += f'''<div class="card" style="position:absolute;left:{x}px;top:140px;width:384px;height:300px;padding:34px">
          <div style="width:64px;height:64px;border-radius:16px;background:#fff;border:1px solid {LINE};display:flex;align-items:center;justify-content:center">{icon(ic,34)}</div>
          <div style="font-size:30px;font-weight:800;color:{NAVY};margin-top:28px">{t}</div>
          <div style="font-size:19px;line-height:1.6;margin-top:10px">{d}</div></div>'''
        if i < 2:
            cx += f'<div style="position:absolute;left:{x+386}px;top:276px">{icon("arrow",26,NAVY)}</div>'
    S.append(frame("圖卡＋icon：流程用圖解不用條列", 5, cx + f'<div class="banner" style="top:480px"><b>記住這個</b>：能畫成圖就不要寫成字。</div>'))
    # 6 對照欄
    def col(x, head, color, items):
        li = "".join(f'<li>{t}</li>' for t in items)
        return f'''<div style="position:absolute;left:{x}px;top:130px;width:576px;height:340px;border-radius:14px;overflow:hidden;border:1px solid {LINE}">
          <div style="background:{color};color:#fff;font-size:27px;font-weight:800;padding:16px 28px">{head}</div>
          <ul class="bl" style="padding:26px 28px;background:{PANEL};height:100%">{li}</ul></div>'''
    S.append(frame("對照欄：方案 A 與方案 B", 6,
        col(48, "方案 A｜手動流程", NAVY, ["彈性高、可逐步調整", "<b class=red>耗時</b>，每次約 2 小時", "適合少量或一次性"]) +
        col(656, "方案 B｜自動化流程", BLUE, ["一次建好、重複使用", "每次約 <span class=b>10 分鐘</span>", "適合常態、大量"]) +
        f'<div class="banner" style="top:496px"><b>建議</b>：先手動驗證，再自動化。</div>'))
    # 7 表格
    rows = [("SolidWorks", "機構設計", "4 / 5"), ("KeyShot", "產品渲染", "3 / 5"), ("Claude Code", "自動化與網頁", "3 / 5")]
    th = "".join(f'<th style="background:{NAVY};color:#fff;text-align:left;padding:14px 22px;font-size:21px">{h}</th>' for h in ["工具", "用途", "熟練度"])
    tr = "".join(f'<tr><td style="background:{SOFT};font-weight:800;color:{NAVY}">{a}</td><td>{b}</td><td class="num">{c}</td></tr>' for a, b, c in rows)
    S.append(frame("表格：表頭深藍、首欄淡藍", 7, f'''
      <style>table{{border-collapse:collapse;width:1184px}}td{{padding:16px 22px;font-size:21px;border-bottom:1px solid {LINE}}}</style>
      <div style="position:absolute;left:48px;top:130px"><table><tr>{th}</tr>{tr}</table></div>'''))
    # 8 數據
    st = [("20+", "個專案"), ("60%", "時間節省"), ("4", "個專業領域")]
    sx = "".join(f'''<div class="card" style="position:absolute;left:{48+i*400}px;top:130px;width:384px;height:200px;padding:30px 34px">
        <div class="num" style="font-size:72px;font-weight:700;color:{BLUE};line-height:1">{v}</div>
        <div style="font-size:21px;color:{NAVY};font-weight:700;margin-top:14px">{l}</div></div>''' for i, (v, l) in enumerate(st))
    S.append(frame("數據頁：大數字帶出重點", 8, sx + f'''
      <ul class="bl" style="position:absolute;left:48px;top:372px;width:1100px"><li>示意數字請標註「示意」，資料裡沒有的數字用 [佔位]</li><li>每頁 3～6 點，條列一行內</li></ul>'''))
    # 9 時程
    ms = [("2026.09", "起步"), ("2026.10", "原型"), ("2026.11", "測試"), ("2026.12", "上線")]
    tl = f'<div style="position:absolute;left:100px;top:262px;width:1080px;height:4px;background:{LINE}"></div>'
    for i, (d, l) in enumerate(ms):
        x = 100 + i * 360
        tl += f'''<div style="position:absolute;left:{x-12}px;top:252px;width:24px;height:24px;border-radius:50%;background:{BLUE if i<3 else NAVY};border:5px solid #fff;box-shadow:0 0 0 2px {BLUE if i<3 else NAVY}"></div>
        <div class="num" style="position:absolute;left:{x-80}px;top:200px;width:160px;text-align:center;font-size:21px;font-weight:700;color:{NAVY}">{d}</div>
        <div style="position:absolute;left:{x-80}px;top:300px;width:160px;text-align:center;font-size:21px;font-weight:700">{l}</div>'''
    S.append(frame("時程頁：里程碑", 9, tl + f'<div class="banner" style="top:450px"><b>下一步</b>：<span class="red">12 月底前</span>完成上線驗收。</div>'))
    # 10 總結
    S.append(frame("總結與後續行動", 10, f'''
      <div style="position:absolute;left:48px;top:122px;width:560px"><div style="font-size:27px;font-weight:800;color:{NAVY};padding-bottom:10px;border-bottom:1px solid {LINE};margin-bottom:22px">總結</div>
        <ul class="bl"><li>結論一：一句話</li><li>結論二：一句話</li><li>結論三：一句話</li></ul></div>
      <div style="position:absolute;left:668px;top:122px;width:564px"><div style="font-size:27px;font-weight:800;color:{NAVY};padding-bottom:10px;border-bottom:1px solid {LINE};margin-bottom:22px">後續行動</div>
        {"".join(f'<div class="card" style="padding:16px 22px;margin-bottom:14px;display:flex;gap:16px;align-items:center"><b class="num" style="font-size:30px;color:{BLUE}">{i}</b><span style="font-size:21px"><b class="n">行動標題</b>　一句說明</span></div>' for i in (1,2,3))}</div>'''))
    # 11 Thank you（主版＝款式 A）
    S.append(thanks("C"))
    # 0 規範頁（放最後當附錄）
    sw = "".join(f'<div style="width:150px"><div style="height:90px;border-radius:12px;background:{c};border:1px solid {LINE}"></div><div class="num" style="font-size:15px;margin-top:8px;color:{NAVY};font-weight:700">{n}</div><div class="num" style="font-size:14px;color:{MUTED}">{c}</div></div>'
                 for n, c in [("深藍 主色", NAVY), ("藍 強調", BLUE), ("淡藍 底／資訊框", SOFT), ("線條", LINE), ("重點紅", RED), ("淺藍 輔助", SKY)])
    S.append(frame("附：色票與字級規範", 11, f'''
      <div style="position:absolute;left:48px;top:122px;display:flex;gap:22px">{sw}</div>
      <div style="position:absolute;left:48px;top:300px;width:1184px;font-size:19px;line-height:2">
        <b class="n">字級</b>　封面／章節 48　｜　內頁標題 37　｜　內文標題 27　｜　內文 24／21　｜　小字 19　｜　圖說 15（px；對應 36／28／20／18、16／14／11 pt）<br>
        <b class="n">字型</b>　中文 微軟正黑體　｜　英文與數字 Arial<br>
        <b class="n">強調</b>　<span class="b">藍＝重點</span>　<span class="n">深藍＝標題</span>　<span class="red">紅＝風險／要求配合（每頁最多 2～3 處）</span><br>
        <b class="n">元件</b>　圓角卡片 14px、膠囊 <span class="pill">標籤</span>、標題下灰線（只比標題長半個字）＋深藍短線、底部深藍＋藍條、藍色圓形頁碼</div>'''))
    S[10], S[11] = S[11], S[10]   # 規範頁在前，謝謝頁固定最後
    return S

def shot(html, png, tmp, name):
    p = os.path.join(tmp, name + ".html")
    open(p, "w", encoding="utf-8").write(f"<!DOCTYPE html><meta charset=utf-8><style>{CSS}</style>{html}")
    subprocess.run([EDGE, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--window-size=1280,720", f"--screenshot={png}", "file:///" + p.replace("\\", "/")],
                   check=True, capture_output=True)

def compare(files, out, cols=2):
    from PIL import Image
    ims = [Image.open(f).resize((640, 360)) for f in files]
    rows = -(-len(ims) // cols)
    sh = Image.new("RGB", (cols * 650 + 10, rows * 370 + 10), "#cbd5e1")
    for i, im in enumerate(ims):
        sh.paste(im, (10 + (i % cols) * 650, 10 + (i // cols) * 370))
    sh.save(out)

def extras(tmp):
    sample = lambda fs: frame("底部款式 " + fs, 5, '<div class="card" style="position:absolute;left:48px;top:130px;width:1184px;height:420px;display:flex;align-items:center;justify-content:center;font-size:24px;color:%s">內容區</div>' % MUTED, fs=fs)
    fl = []
    for fs in "ABCD":
        f = os.path.join(OUT, f"底部款式{fs}.png"); shot(sample(fs), f, tmp, "foot" + fs); fl.append(f)
    compare(fl, os.path.join(OUT, "底部款式比較.png"))
    tl = []
    for v in "ABCD":
        f = os.path.join(OUT, f"謝謝頁款式{v}.png"); shot(thanks(v), f, tmp, "thx" + v); tl.append(f)
    compare(tl, os.path.join(OUT, "謝謝頁款式比較.png"))

def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = tempfile.mkdtemp()
    names = ["01封面", "02綱要", "03章節", "04條列", "05圖卡", "06對照", "07表格", "08數據", "09時程", "10總結", "11規範", "12謝謝"]
    for name, body in zip(names, slides()):
        html = f"<!DOCTYPE html><meta charset=utf-8><style>{CSS}</style>{body}"
        p = os.path.join(tmp, name + ".html")
        open(p, "w", encoding="utf-8").write(html)
        png = os.path.join(OUT, name + ".png")
        subprocess.run([EDGE, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                        "--window-size=1280,720", f"--screenshot={png}", "file:///" + p.replace("\\", "/")],
                       check=True, capture_output=True)
        print("OK", png)
    # 總覽
    from PIL import Image
    imgs = [Image.open(os.path.join(OUT, n + ".png")) for n in names]
    tw, th = 640, 360
    sheet = Image.new("RGB", (tw * 3 + 40, th * 4 + 50), "#cbd5e1")
    for i, im in enumerate(imgs):
        sheet.paste(im.resize((tw, th)), (10 + (i % 3) * (tw + 10), 10 + (i // 3) * (th + 10)))
    sheet.save(os.path.join(OUT, "00總覽.png"))


if __name__ == "__main__":
    main()
