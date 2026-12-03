// Scans everything under site/ for data that must not be published:
//   - Taiwan mobile phone numbers (README: the phone number stays private)
//   - key/token shapes (API keys, private keys)
// Email address and LINE ID are published on purpose and are NOT flagged.
import fs from "node:fs";
import path from "node:path";
import { SITE, finish } from "./lib.mjs";

const TEXT = /\.(html|js|css|xml|txt|json|svg|webmanifest)$/i;
const RULES = [
  [/(?<![\d])(?:\+?886[-\s]?|0)9\d{2}[-\s]?\d{3}[-\s]?\d{3}(?![\d])/, "疑似手機號碼"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "私鑰"],
  [/\b(?:sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AIza[0-9A-Za-z_-]{30,}|xox[abprs]-[A-Za-z0-9-]{10,})\b/, "疑似金鑰或 token"],
];

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (TEXT.test(e.name)) yield p;
  }
}

const problems = [];
for (const file of walk(SITE)) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (line.length > 20000) return; // inlined base64 models etc.
    for (const [re, label] of RULES) {
      const m = line.match(re);
      if (m) problems.push(`${path.relative(SITE, file)}:${i + 1} ${label}：${m[0].slice(0, 12)}…`);
    }
  });
}
finish("敏感資料檢查", problems);
