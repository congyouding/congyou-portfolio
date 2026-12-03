'use strict';
/* 靜態網站產生器：pages/*.html 只寫內容，這裡套上共用的頁首、頁尾、搜尋引擎和分享設定，輸出到 site/
   用法：node build.js（不用安裝任何套件）。改了 site.json 或 pages/ 之後重跑一次 */
const fs = require('fs'), path = require('path');
const ROOT = __dirname, OUT = path.join(ROOT, 'site');
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.json'), 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
/* 網站放在網域的哪一層（base，預設 /）：連結和樣式都從這裡算，404 頁在任何網址下都拿得到樣式 */
const BASE = (S.base || '/').replace(/\/?$/, '/');
const at = p => BASE + (p === './' || p === 'index.html' ? '' : p);
const url = p => (S.domain ? S.domain.replace(/\/$/, '') : '') + '/' + (p === 'index.html' ? '' : p);
const pages = fs.readdirSync(path.join(ROOT, 'pages')).filter(f => f.endsWith('.html'));
for (const f of pages) {
  const src = fs.readFileSync(path.join(ROOT, 'pages', f), 'utf8');
  /* 每頁開頭的註解寫標題和描述：<!-- title: 產品 | desc: ... -->；頁面裡的站內連結寫 {{base}}products.html */
  const meta = Object.fromEntries((/<!--([\s\S]*?)-->/.exec(src) || ['', ''])[1].split('|').map(x => x.split(':').map(s => s.trim())).filter(x => x[0]).map(([k, ...v]) => [k, v.join(':')]));
  const title = meta.title ? `${meta.title}｜${S.name}` : `${S.name}｜${S.tagline}`;
  const desc = meta.desc || S.tagline;
  const nav = S.nav.map(([t, h]) => `<a href="${at(h)}"${h === f || (h === './' && f === 'index.html') ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('');
  const html = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${S.domain ? `<link rel="canonical" href="${esc(url(f))}">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${S.domain ? `<meta property="og:url" content="${esc(url(f))}">` : ''}
${S.ogImage ? `<meta property="og:image" content="${esc(url(S.ogImage))}">` : ''}
<meta name="theme-color" content="${esc(S.color)}">
<link rel="stylesheet" href="${BASE}css/site.css">
${f === '404.html' ? '<meta name="robots" content="noindex">' : ''}
</head>
<body>
<header class="sh"><div class="wrap">
  ${S.logo ? `<a href="${BASE}"><img src="${BASE}${esc(S.logo)}" alt="${esc(S.name)}" height="40"></a>` : `<a class="logo-ph" href="${BASE}" aria-label="${esc(S.name)} 首頁">公司 LOGO</a>`}
  <nav class="nav" aria-label="主選單">${nav}</nav>
</div></header>
<main>
${src.replace(/<!--[\s\S]*?-->\s*/, '').replace(/\{\{base\}\}/g, BASE)}
</main>
<footer class="sf"><div class="wrap"><span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>${esc(S.footer || '')}</span></div></footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, f), html.replace(/\n{2,}/g, '\n'));
}
/* 搜尋引擎：有網域才產生 sitemap */
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n${S.domain ? `Sitemap: ${url('sitemap.xml')}\n` : ''}`);
if (S.domain) fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(f => f !== '404.html').map(f => `  <url><loc>${esc(url(f))}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`產生 ${pages.length} 頁 → site/${S.domain ? '' : '（還沒有網域：沒產生 sitemap.xml、分享網址）'}`);
