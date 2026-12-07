// Site sweep for web-design-review §3: every page × 1440/1024/768/390 × each language.
// Finds: horizontal overflow, text < 14px, tap targets < 40px, clipped text, h1 count / heading skips,
// duplicate ids, axe (wcag2a/aa + best-practice) at 1440 and 390, broken internal links, JS errors.
// Usage: node audit.cjs http://localhost:8093 [/page.html ...]   (no pages = crawl links from the home page)
// Options via env: LANGS="zh,en" (sets localStorage site-lang before load), LANG_KEY=site-lang, AXE=/path/to/axe.min.js
// Needs Playwright (preinstalled in cloud sessions; on a laptop: npm i -D playwright && npx playwright install chromium)
// and axe-core (npm i axe-core in any folder, then pass AXE=.../node_modules/axe-core/axe.min.js).
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = (process.argv[2] || 'http://localhost:8093').replace(/\/$/, '');
let pages = process.argv.slice(3);
const LANGS = (process.env.LANGS || 'zh').split(',');
const KEY = process.env.LANG_KEY || 'site-lang';
let AXE = '';
try { AXE = fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { console.log('note: axe-core not found, skipping axe (set AXE=path/to/axe.min.js)'); }

(async () => {
  const b = await chromium.launch(); const out = new Set(); const add = s => out.add(s);
  if (!pages.length) {
    const p = await b.newPage(); await p.goto(BASE + '/');
    pages = ['/', ...new Set((await p.$$eval('a[href]', a => a.map(x => x.href))).filter(h => h.startsWith(new URL(BASE).origin)).map(h => new URL(h).pathname))];
    pages = [...new Set(pages)].filter(u => !u.startsWith('/admin')); await p.close();
  }
  for (const lang of LANGS) for (const w of [1440, 1024, 768, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    if (lang !== 'zh') await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, lang]);
    const p = await ctx.newPage(); p.on('pageerror', e => add(`JS error ${e}`));
    for (const u of pages) {
      const r = await p.goto(BASE + u, { waitUntil: 'networkidle' });
      if (!r.ok() && !/404/.test(u)) add(`${u} HTTP ${r.status()}`);
      const res = await p.evaluate(() => {
        const f = [];
        if (document.documentElement.scrollWidth > innerWidth) f.push('overflow ' + (document.documentElement.scrollWidth - innerWidth) + 'px');
        document.querySelectorAll('body *').forEach(e => {
          const cs = getComputedStyle(e), rc = e.getBoundingClientRect();
          if (!rc.width || cs.visibility === 'hidden' || cs.display === 'none' || e.closest('[aria-hidden="true"]')) return;
          const own = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
          if (own && parseFloat(cs.fontSize) < 14) f.push(`small text ${cs.fontSize} "${e.textContent.trim().slice(0, 20)}"`);
          if (e.matches('a,button,select,input,textarea') && !e.closest('p,li,dd,nav[aria-label*="麵包屑"],.crumb') && e.offsetParent && (rc.height < 40 || rc.width < 40)) f.push(`small tap target ${Math.round(rc.width)}x${Math.round(rc.height)} ${e.tagName} "${(e.textContent || e.name || '').trim().slice(0, 16)}"`);
          if (own && e.scrollWidth > e.clientWidth + 1 && cs.overflow !== 'visible') f.push(`clipped "${e.textContent.trim().slice(0, 20)}"`);
        });
        const hs = [...document.querySelectorAll('h1,h2,h3,h4')].map(h => +h.tagName[1]);
        if (hs.filter(x => x === 1).length !== 1) f.push('h1 count ' + hs.filter(x => x === 1).length);
        for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) { f.push('heading level skipped'); break; }
        const ids = [...document.querySelectorAll('[id]')].map(e => e.id); if (new Set(ids).size !== ids.length) f.push('duplicate id');
        return f;
      });
      res.forEach(x => add(`${lang} ${w} ${u}: ${x}`));
      if (AXE && (w === 1440 || w === 390)) {
        await p.addScriptTag({ content: AXE });
        const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map(v => `${v.id} x${v.nodes.length} ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ')}`));
        v.forEach(x => add(`${lang} ${w} ${u}: axe ${x}`));
      }
    }
    await ctx.close();
  }
  const p = await b.newPage(); const seen = new Set();
  for (const u of pages) { await p.goto(BASE + u); for (const h of await p.$$eval('a[href]', a => a.map(x => x.href))) { const k = h.split('#')[0]; if (!k.startsWith(BASE) || seen.has(k)) continue; seen.add(k); const r = await p.request.get(k, { maxRedirects: 5 }); if (r.status() >= 400) add(`broken link ${k} (from ${u})`); } }
  console.log(`pages: ${pages.join(' ')}\nlangs: ${LANGS.join(',')}  widths: 1440 1024 768 390`);
  console.log(out.size ? [...out].join('\n') : 'clean');
  await b.close();
})();
