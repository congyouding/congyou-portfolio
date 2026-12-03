// Accessibility check with axe-core in a real browser (Playwright + Chromium).
// Every public page is tested in Chinese and English; on the home page the
// "聯絡我" and "看履歷" menus are also tested while open.
//   error:   critical / serious violations
//   warning: moderate / minor violations
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { SITE, htmlFiles, rel, isRedirectPage, finish } from "./lib.mjs";

// Known violations that are reported as warnings until fixed: rule id -> CSS selector it applies to.
// Remove an entry once it is fixed, so it fails the check again if it comes back.
const KNOWN = {
};
const SKIP = new Set([]); // pages to leave out of the axe run (none at the moment)
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".pdf": "application/pdf", ".xml": "application/xml" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(SITE, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const pages = htmlFiles().filter((f) => !SKIP.has(rel(f)) && !isRedirectPage(fs.readFileSync(f, "utf8"))).map(rel);
const browser = await chromium.launch();
const problems = [];
const warnings = [];

async function audit(page, label) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  for (const v of violations) {
    const msg = `${label}：${v.id}（${v.impact}）${v.help}，${v.nodes.length} 處，例如 ${v.nodes[0].target.join(" ")}`;
    const known = KNOWN[v.id] && v.nodes.every((n) => n.target.join(" ") === KNOWN[v.id]);
    (!known && (v.impact === "critical" || v.impact === "serious") ? problems : warnings).push(known ? `（已知）${msg}` : msg);
  }
}

try {
  for (const lang of ["zh", "en"]) {
    const ctx = await browser.newContext();
    // 開場動畫當作已播過：進場的淡入會讓 axe 量到半透明的字，誤判對比不足
    await ctx.addInitScript((l) => { try { localStorage.setItem("portfolio-lang", l); sessionStorage.setItem("dotti-intro", "1"); } catch (e) {} }, lang);
    const page = await ctx.newPage();
    for (const p of pages) {
      await page.goto(`${origin}/${p}`, { waitUntil: "load" });
      await audit(page, `${p} [${lang}]`);
      if (p === "index.html") {
        for (const btn of ['[aria-controls="contact-menu"]', '[aria-controls="resume-menu"]']) {
          const b = page.locator(btn);
          if (await b.count()) { await b.click(); await page.waitForTimeout(400); await audit(page, `${p} [${lang}] 展開 ${btn}`); await page.keyboard.press("Escape"); }
        }
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
finish("無障礙檢查（axe）", problems, warnings);
