// Runs html-validate on every page except the ones listed in KNOWN_ISSUES.
// KNOWN_ISSUES: pages with real structural problems that have not been fixed yet.
// Remove a page from this list once it is fixed, so the check covers it again.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { htmlFiles, rel, ROOT } from "./lib.mjs";

const KNOWN_ISSUES = {  // file -> reason; none at the moment
};

const files = htmlFiles().filter((f) => !(rel(f) in KNOWN_ISSUES));
for (const [f, why] of Object.entries(KNOWN_ISSUES)) console.warn(`略過 ${f}：${why}`);

const cli = path.join(ROOT, "node_modules", "html-validate", "bin", "html-validate.mjs");
const r = spawnSync(process.execPath, [cli, ...files], { cwd: ROOT, stdio: "inherit" });
process.exit(r.status ?? 1);
