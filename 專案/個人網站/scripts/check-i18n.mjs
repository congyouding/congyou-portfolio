// Checks the zh/en switch the same way site/i18n.js applies it:
// the dictionary key is the Chinese text itself, matched against whole text nodes
// and the alt / aria-label / title attributes.
//   error:   Chinese text on a page that has no key in the dictionary (it would stay Chinese in English mode)
//   warning: dictionary key that appears on no page (leftover after a text change)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import * as cheerio from "cheerio";
import { SITE, htmlFiles, rel, isRedirectPage, finish } from "./lib.mjs";

const src = fs.readFileSync(path.join(SITE, "i18n.js"), "utf8");
const start = src.indexOf("var EN = {");
const end = src.indexOf("\n  };", start);
if (start < 0 || end < 0) {
  console.error("找不到 i18n.js 裡的 var EN = { … }; 請確認格式沒變");
  process.exit(1);
}
const EN = vm.runInNewContext("(" + src.slice(start + "var EN = ".length, end + 4) + ")");
const CJK = /[\u3400-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]/;
// Chinese text that is intentionally not translated (proper nouns, names). Keep this list short.
const ALLOW = new Set([]);

const problems = [];
const used = new Set();
let allHtml = "";
const ATTRS = ["alt", "aria-label", "title"];

for (const file of htmlFiles()) {
  const html = fs.readFileSync(file, "utf8");
  allHtml += html;
  if (isRedirectPage(html) || !/i18n\.js/.test(html)) continue;
  const $ = cheerio.load(html);
  const page = rel(file);

  const check = (text, where) => {
    const key = text.trim();
    if (!key) return;
    if (Object.prototype.hasOwnProperty.call(EN, key)) { used.add(key); return; }
    if (CJK.test(key) && !ALLOW.has(key)) problems.push(`${page}（${where}）缺英文：${key.slice(0, 60)}`);
  };

  check($("title").text(), "title");
  $("body *").contents().each((_, n) => {
    if (n.type !== "text") return;
    const parent = n.parent && n.parent.name;
    if (parent === "script" || parent === "style") return;
    check(n.data, "文字");
  });
  $("[alt],[aria-label],[title]").each((_, el) => {
    if ($(el).hasClass("lang-btn")) return;
    for (const a of ATTRS) { const v = $(el).attr(a); if (v) check(v, a); }
  });
}

const warnings = Object.keys(EN).filter((k) => !used.has(k) && !allHtml.includes(k)).map((k) => `字典有但沒有頁面用到：${k.slice(0, 60)}`);
finish("字典檢查（i18n）", problems, warnings);
