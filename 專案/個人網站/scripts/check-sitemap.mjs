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
const locOf = new Map();
for (const loc of locs) {
  if (!loc.startsWith(ORIGIN)) { problems.push(`sitemap 有不是 ${ORIGIN} 的網址：${loc}`); continue; }
  // Cloudflare Pages 會把 .html 網址轉到沒有副檔名的版本，sitemap 寫 .html 會被 Google 判成「頁面會重新導向」
  if (loc.endsWith(".html")) problems.push(`sitemap 網址不要寫 .html（主機會轉址）：${loc}`);
  const f = toFile(loc);
  if (!f) problems.push(`sitemap 列了不存在的頁面：${loc}`);
  else { listed.add(f); locOf.set(f, loc); }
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
  // 標準網址、og:url 要和 sitemap 寫的一模一樣，不然 Google 會自己挑另一個當正本（「重複網頁」）
  const loc = locOf.get(file);
  if (loc) {
    const canonical = $('link[rel="canonical"]').attr("href");
    const ogUrl = $('meta[property="og:url"]').attr("content");
    if (canonical !== loc) problems.push(`${rel(file)} 的 canonical（${canonical}）和 sitemap 的 ${loc} 不一樣`);
    if (ogUrl && ogUrl !== loc) problems.push(`${rel(file)} 的 og:url（${ogUrl}）和 sitemap 的 ${loc} 不一樣`);
  }
}
finish("sitemap 檢查", problems);
