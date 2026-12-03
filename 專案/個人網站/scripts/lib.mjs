// Shared helpers for the site checks. Run all scripts from the project folder (專案/個人網站).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITE = path.join(ROOT, "site");

/** All .html files under site/, as absolute paths. */
export function htmlFiles(dir = SITE) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

/** Path relative to site/, with forward slashes (e.g. "works/dotti.html"). */
export const rel = (p) => path.relative(SITE, p).split(path.sep).join("/");

/** Pages that only redirect elsewhere (short links); they carry no content to check. */
export function isRedirectPage(html) {
  return /<meta[^>]+http-equiv=["']?refresh/i.test(html);
}

export function finish(name, problems, warnings = []) {
  for (const w of warnings) console.warn(`警告 ${w}`);
  if (problems.length) {
    console.error(`\n${name}：${problems.length} 個問題`);
    for (const p of problems) console.error(`  ✗ ${p}`);
    process.exit(1);
  }
  console.log(`${name}：通過${warnings.length ? `（${warnings.length} 個警告）` : ""}`);
}
