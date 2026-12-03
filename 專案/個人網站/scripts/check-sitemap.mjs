// sitemap.xml must list every public page, and only pages that exist.
// A page is "not public" if it is a redirect page (short link) or has <meta name="robots" content="noindex">.
import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { SITE, htmlFiles, rel, isRedirectPage, finish } from "./lib.mjs";

const ORIGIN = "https://congyou727.com";
// Public pages that are intentionally NOT in the sitemap.
const NOT_LISTED = new Set([
]);
const xml = fs.readFileSync(path.join(SITE, "sitemap.xml"), "utf8");
const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
const problems = [];

const toFile = (loc) => {
  if (!loc.startsWith(ORIGIN)) return null;
  const p = decodeURIComponent(loc.slice(ORIGIN.length)) || "/";
  const base = path.join(SITE, p);
  return [base, base + ".html", path.join(base, "index.html")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) || null;
};

const listed = new Set();
for (const loc of locs) {
  if (!loc.startsWith(ORIGIN)) { problems.push(`sitemap 有不是 ${ORIGIN} 的網址：${loc}`); continue; }
  const f = toFile(loc);
  if (!f) problems.push(`sitemap 列了不存在的頁面：${loc}`);
  else listed.add(f);
}

for (const file of htmlFiles()) {
  const html = fs.readFileSync(file, "utf8");
  const $ = cheerio.load(html);
  const noindex = /noindex/i.test($('meta[name="robots"]').attr("content") || "");
  if (isRedirectPage(html) || noindex) {
    if (listed.has(file)) problems.push(`${rel(file)} 是跳轉頁或 noindex，不該放進 sitemap`);
    continue;
  }
  if (!listed.has(file) && !NOT_LISTED.has(rel(file))) problems.push(`${rel(file)} 是公開頁面，但 sitemap 沒有列`);
}
finish("sitemap 檢查", problems);
