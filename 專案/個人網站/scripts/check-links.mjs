// Internal links only: every href/src that points inside the site must exist,
// and every #anchor must match an id on the target page.
// External links (https://…) are not checked here: they are slow and can fail for reasons we cannot fix.
import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { SITE, htmlFiles, rel, isRedirectPage, finish } from "./lib.mjs";

const problems = [];
const idCache = new Map();

function resolveTarget(fromFile, ref) {
  const clean = ref.split("#")[0].split("?")[0];
  const base = clean.startsWith("/") ? path.join(SITE, clean) : path.resolve(path.dirname(fromFile), clean);
  const decoded = decodeURIComponent(base);
  const candidates = [decoded, decoded + ".html", path.join(decoded, "index.html")];
  return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) || null;
}

function idsOf(file) {
  if (!idCache.has(file)) {
    const $ = cheerio.load(fs.readFileSync(file, "utf8"));
    idCache.set(file, new Set($("[id]").map((_, e) => $(e).attr("id")).get()));
  }
  return idCache.get(file);
}

const SKIP = /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i;
// Paths answered by Pages Functions, not by a file in site/ (see functions/ and lib/admin-login.js).
const FUNCTION_PATHS = new Set(["/admin/logout", "/admin/login"]);

for (const file of htmlFiles()) {
  const html = fs.readFileSync(file, "utf8");
  const $ = cheerio.load(html);
  const page = rel(file);
  const refs = [];
  $("a[href],link[href]").each((_, e) => refs.push($(e).attr("href")));
  $("img[src],script[src],source[src],video[src],audio[src],iframe[src]").each((_, e) => refs.push($(e).attr("src")));
  $("video[poster]").each((_, e) => refs.push($(e).attr("poster")));
  $("[srcset]").each((_, e) => $(e).attr("srcset").split(",").forEach((s) => refs.push(s.trim().split(/\s+/)[0])));
  const meta = html.match(/http-equiv=["']?refresh["']?[^>]*content=["'][^"']*url=([^"']+)/i);
  if (meta) refs.push(meta[1]);

  for (const ref of refs) {
    if (!ref || SKIP.test(ref) || FUNCTION_PATHS.has(ref)) continue;
    const [pathPart, hash] = ref.split("#");
    const target = pathPart === "" ? file : resolveTarget(file, pathPart);
    if (!target) { problems.push(`${page}：找不到 ${ref}`); continue; }
    if (hash && target.endsWith(".html") && !idsOf(target).has(decodeURIComponent(hash))) {
      problems.push(`${page}：${ref} 的錨點 #${hash} 在 ${rel(target)} 裡不存在`);
    }
  }
}
// _redirects (Cloudflare Pages): every internal destination must exist.
const redirects = path.join(SITE, "_redirects");
if (fs.existsSync(redirects)) {
  fs.readFileSync(redirects, "utf8").split(/\r?\n/).forEach((line, i) => {
    const parts = line.trim().split(/\s+/);
    if (!parts[0] || parts[0].startsWith("#")) return;
    const [from, to, code] = parts;
    if (!to || (code && !/^(301|302|303|307|308|200|404)$/.test(code))) { problems.push(`_redirects 第 ${i + 1} 行格式不對：${line.trim()}`); return; }
    if (!SKIP.test(to) && !resolveTarget(path.join(SITE, "index.html"), to)) problems.push(`_redirects 第 ${i + 1} 行：${from} 轉到 ${to}，但這個檔案不存在`);
  });
}
finish("內部連結檢查", problems);
