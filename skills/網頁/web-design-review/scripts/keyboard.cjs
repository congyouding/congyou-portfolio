// Keyboard probe for web-design-review §3 step 5: Tab order (first N stops with focus-ring style),
// mobile menu opens and Esc closes it with focus back on the toggle.
// Usage: node keyboard.cjs http://localhost:8093/page.html [width=390] [tabs=6]
// Menu toggle is found by aria-expanded + aria-controls; skip that part when there is none.
const { chromium } = require('playwright');
const [url = 'http://localhost:8093/', w = '390', n = '6'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 844 } });
  await p.goto(url);
  const stops = [];
  for (let i = 0; i < +n; i++) {
    await p.keyboard.press('Tab');
    stops.push(await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return `${e.tagName}"${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 12)}"@${Math.round(r.left)},${Math.round(r.top)} outline:${cs.outlineStyle}`; }));
  }
  console.log('Tab order (check it matches the visual order, left→right, top→bottom):\n  ' + stops.join('\n  '));
  const t = await p.$('[aria-expanded][aria-controls]');
  if (t && await t.isVisible()) {
    await t.click(); const id = await t.getAttribute('aria-controls');
    const open = await p.isVisible('#' + id); await p.keyboard.press('Escape');
    const closed = !(await p.isVisible('#' + id)); const back = await p.evaluate(el => document.activeElement === el, t);
    console.log(`menu: opens=${open} escCloses=${closed} focusBack=${back}`);
  } else console.log('menu: no visible aria-expanded toggle at this width');
  await b.close();
})();
