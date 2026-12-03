#!/usr/bin/env python3
"""用個人簡報範本（assets/template.pptx）組出新簡報：複製範本頁、換文字、刪掉沒用到的頁。

用法：
    python make_deck.py dump [範本.pptx]            列出範本每頁的段落文字（寫 plan 前先看）
    python make_deck.py plan.json -o 輸出.pptx      依 plan 組簡報

plan.json：
{
  "template": "../assets/template.pptx",          // 選填，相對 plan.json
  "slides": [
    {"from": 1, "texts": {"把想法做出來，": "新標題第一行", "AI 工具實作分享 ｜ 副標題範例": "新副標"},
     "notes": "講者備忘"},
    {"from": 4, "texts": {"條列說明頁：標題寫結論": "標題", "一頁一個重點，每點一行內講完": "第一點"}}
  ]
}
- "from"：範本頁號（1 起算）；同一頁可以用很多次。
- "texts"：整段「舊文字 → 新文字」。新文字可用 **粗體**、[[紅色粗體]]、{{藍色粗體}}。
  沒列到的段落保持原樣（記得把範例字都換掉）。表格儲存格也用同樣方式換。
- 想增減條列：把同一版型的段落多寫幾條無法自動新增，請改用較合適的版型，或用 python-pptx 另外處理。
"""
import copy
import json
import os
import re
import sys

from pptx import Presentation
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml.ns import qn
from lxml import etree

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_TEMPLATE = os.path.normpath(os.path.join(HERE, "..", "assets", "template.pptx"))
BLUE, RED = "1F6FEB", "D92D20"


def all_paragraphs(slide):
    for sh in slide.shapes:
        if sh.has_text_frame:
            for p in sh.text_frame.paragraphs:
                yield p
        if getattr(sh, "has_table", False) and sh.has_table:
            for row in sh.table.rows:
                for cell in row.cells:
                    for p in cell.text_frame.paragraphs:
                        yield p


def ptext(p):
    return "".join(r.text for r in p.runs)


def dump(path):
    prs = Presentation(path)
    for i, s in enumerate(prs.slides, 1):
        print(f"--- 第 {i} 頁 ---")
        for p in all_paragraphs(s):
            t = ptext(p)
            if t.strip():
                print("  ", t)


def duplicate(prs, src):
    dst = prs.slides.add_slide(prs.slide_layouts[6])
    for sh in list(dst.shapes):
        sh._element.getparent().remove(sh._element)
    bg = src._element.cSld.find(qn("p:bg"))
    if bg is not None:
        old = dst._element.cSld.find(qn("p:bg"))
        if old is not None:
            dst._element.cSld.remove(old)
        dst._element.cSld.insert(0, copy.deepcopy(bg))
    tree = dst.shapes._spTree
    for el in src.shapes._spTree:
        if el.tag in (qn("p:nvGrpSpPr"), qn("p:grpSpPr")):
            continue
        new = copy.deepcopy(el)
        for blip in new.iter(qn("a:blip")):
            rid = blip.get(qn("r:embed"))
            if rid:
                part = src.part.related_part(rid)
                blip.set(qn("r:embed"), dst.part.relate_to(part, RT.IMAGE))
        tree.append(new)
    return dst


def rebuild(p, new):
    runs = p.runs
    base = max(runs, key=lambda r: len(r.text))
    base_rpr = copy.deepcopy(base._r.find(qn("a:rPr")))
    for r in runs:
        p._p.remove(r._r)
    end = p._p.find(qn("a:endParaRPr"))
    for seg, style in parse(new):
        r = etree.Element(qn("a:r"))
        rpr = copy.deepcopy(base_rpr) if base_rpr is not None else etree.Element(qn("a:rPr"))
        if style:
            rpr.set("b", "1")
            for c in rpr.findall(qn("a:solidFill")):
                rpr.remove(c)
            if style in ("red", "blue"):
                sf = etree.Element(qn("a:solidFill"))
                etree.SubElement(sf, qn("a:srgbClr")).set("val", RED if style == "red" else BLUE)
                ln = rpr.find(qn("a:ln"))
                (ln.addnext(sf) if ln is not None else rpr.insert(0, sf))
            elif base_rpr.find(qn("a:solidFill")) is not None:
                rpr.insert(0, copy.deepcopy(base_rpr.find(qn("a:solidFill"))))
        r.append(rpr)
        etree.SubElement(r, qn("a:t")).text = seg
        (end.addprevious(r) if end is not None else p._p.append(r))


def tw(txt, size):
    import unicodedata
    return sum(size if unicodedata.east_asian_width(c) in "WF" else size * 0.6 for c in txt)


def fix_rules(slide):
    """標題換字後，把標題下的線調成「標題長度 + 半個字寬」（內頁灰線；封面深藍＋藍雙色線）。"""
    from pptx.util import Pt
    shapes = list(slide.shapes)
    near = lambda a, b: abs(a - Pt(b)) < Pt(1)
    for sh in shapes:   # 內頁
        if sh.has_text_frame and near(sh.top, 16.5) and sh.text_frame.paragraphs and sh.text_frame.text.strip():
            t = sh.text_frame.text
            for r_ in shapes:
                if near(r_.top, 67.5) and near(r_.height, 1.5):
                    r_.width = Pt(tw(t, 28) + 14)
    for sh in shapes:   # 封面
        if sh.has_text_frame and near(sh.top, 161.25) and len(sh.text_frame.paragraphs) >= 2:
            last = sh.text_frame.paragraphs[-1]
            total = tw(ptext(last), 36) + 18
            rules = sorted([r_ for r_ in shapes if near(r_.top, 292.5) and near(r_.height, 4.5)], key=lambda r_: r_.left)
            if len(rules) == 2:
                rules[0].width = Pt(total * 0.7)
                rules[1].left = rules[0].left + rules[0].width
                rules[1].width = Pt(total * 0.3)


def parse(s):
    out = []
    for m in re.finditer(r"\*\*(.+?)\*\*|\[\[(.+?)\]\]|\{\{(.+?)\}\}|([^*\[{]+|[*\[{])", s):
        if m.group(1):
            out.append((m.group(1), "bold"))
        elif m.group(2):
            out.append((m.group(2), "red"))
        elif m.group(3):
            out.append((m.group(3), "blue"))
        else:
            out.append((m.group(4), None))
    return out


def build(plan_path, out):
    plan = json.load(open(plan_path, encoding="utf-8"))
    base = os.path.dirname(os.path.abspath(plan_path))
    tpl = plan.get("template")
    tpl = os.path.normpath(os.path.join(base, tpl)) if tpl else DEFAULT_TEMPLATE
    prs = Presentation(tpl)
    originals = list(prs.slides)
    n0 = len(originals)
    for item in plan["slides"]:
        new = duplicate(prs, originals[item["from"] - 1])
        texts = item.get("texts", {})
        used = set()
        for p in all_paragraphs(new):
            t = ptext(p)
            if t in texts and p.runs:
                rebuild(p, texts[t])
                used.add(t)
        fix_rules(new)
        for miss in set(texts) - used:
            print(f"警告：第 {item['from']} 頁找不到段落「{miss}」", file=sys.stderr)
        if item.get("notes"):
            new.notes_slide.notes_text_frame.text = item["notes"]
    ids = prs.slides._sldIdLst
    for sldId in list(ids)[:n0]:
        prs.part.drop_rel(sldId.rId)
        ids.remove(sldId)
    prs.save(out)
    print("OK", out)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "dump":
        dump(a[1] if len(a) > 1 else DEFAULT_TEMPLATE)
    elif a:
        out = a[a.index("-o") + 1] if "-o" in a else "output.pptx"
        build(a[0], out)
    else:
        print(__doc__)
