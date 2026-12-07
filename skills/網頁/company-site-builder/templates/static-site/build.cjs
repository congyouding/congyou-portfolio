'use strict';
/* 靜態網站產生器：pages/*.html 只寫內容，這裡套上共用的頁首、頁尾、搜尋引擎和分享設定，輸出到 site/
   用法：node build.cjs（不用安裝任何套件）。改了 site.json 或 pages/ 之後重跑一次 */
const fs = require('fs'), path = require('path');
const ROOT = __dirname, OUT = path.join(ROOT, 'site');
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.json'), 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
/* 網站放在網域的哪一層（base，預設 /）：連結和樣式都從這裡算，404 頁在任何網址下都拿得到樣式 */
const BASE = (S.base || '/').replace(/\/?$/, '/');
const at = p => BASE + (p === './' || p === 'index.html' ? '' : p);
const url = p => (S.domain ? S.domain.replace(/\/$/, '') : '') + '/' + (p === 'index.html' ? '' : p);
/* 頁尾社群圖示（線條 24px、currentColor）。網址空白的只顯示虛線佔位，不放空連結 */
const ICON = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  phone: '<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
  facebook: '<path d="M14 21v-8h3l.5-3H14V8.5c0-1 .4-1.5 1.5-1.5H18V4h-3c-2.5 0-4 1.5-4 4v2H8v3h3v8"/>',
  line: '<path d="M12 4c5 0 9 3 9 7 0 4.5-5.5 8-9 9.5l.5-3C7.5 17.5 3 14.5 3 11c0-4 4-7 9-7z"/>'
};
const svg = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ''}</svg>`;
const year = new Date().getFullYear();
const social = (S.social || []).map(([k, label, href]) => href
  ? `<a class="soc" href="${href === './' ? BASE : esc(href)}" aria-label="${esc(label)}" title="${esc(label)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${svg(k)}</a>`
  : `<span class="soc ph" title="${esc(label)}（[佔位] 網址）">${svg(k)}</span>`).join('');
const legal = (S.legal || []).map(([t, h]) => `<a href="${at(h)}">${esc(t)}</a>`).join('<span class="sep" aria-hidden="true">｜</span>');
const footer = `<footer class="sf"><div class="wrap">
  <div class="sf-top"><span class="sf-label">Follow Us</span><div class="socs">${social}</div></div>
  <div class="sf-bot">
    <div class="sf-left">${S.logo ? `<img src="${BASE}${esc(S.logo)}" alt="${esc(S.name)}" height="32">` : '<span class="logo-ph rev">公司 LOGO</span>'}<nav class="sf-legal" aria-label="法律資訊">${legal}</nav></div>
    <div class="sf-right"><span>${esc(S.footer || '')}</span><span>Copyright © ${S.since && S.since != year ? esc(S.since) + ' - ' : ''}${year} ${esc(S.name)} <span>版權所有</span></span></div>
  </div>
</div></footer>`;
const fab = `<aside class="fab" aria-label="快速連結"><a class="fab-q" href="${BASE}contact.html#form" aria-label="詢價" title="詢價">${svg('mail')}</a><button type="button" class="fab-top" aria-label="回頂端" title="回頂端" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button></aside>`;
/* 404 和範本頁（*-sample.html）不給搜尋引擎收錄、不進 sitemap；上線前範本頁要刪掉或改名 */
const hidden = f => f === '404.html' || /-sample\.html$/.test(f);
const pages = fs.readdirSync(path.join(ROOT, 'pages')).filter(f => f.endsWith('.html'));
for (const f of pages) {
  const src = fs.readFileSync(path.join(ROOT, 'pages', f), 'utf8');
  /* 每頁開頭的註解寫標題和描述：<!-- title: 產品 | desc: ... -->；頁面裡的站內連結寫 {{base}}products.html */
  const meta = Object.fromEntries((/<!--([\s\S]*?)-->/.exec(src) || ['', ''])[1].split('|').map(x => x.split(':').map(s => s.trim())).filter(x => x[0]).map(([k, ...v]) => [k, v.join(':')]));
  const title = meta.title ? `${meta.title}｜${S.name}` : `${S.name}｜${S.tagline}`;
  const desc = meta.desc || S.tagline;
  const nav = S.nav.map(([t, h]) => `<a href="${at(h)}"${h === f || (h === './' && f === 'index.html') || (h === 'news.html' && f.startsWith('news-')) || (h === 'products.html' && f.startsWith('product-')) ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('');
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
${hidden(f) ? '<meta name="robots" content="noindex">' : ''}
</head>
<body>
<header class="sh"><div class="wrap">
  ${S.logo ? `<a href="${BASE}"><img src="${BASE}${esc(S.logo)}" alt="${esc(S.name)}" height="40"></a>` : `<a class="logo-ph" href="${BASE}" aria-label="${esc(S.name)} 首頁">公司 LOGO</a>`}
  <button type="button" class="menu" aria-expanded="false" aria-controls="nav" aria-label="選單"><span></span></button>
  <nav class="nav" id="nav" aria-label="主選單">${nav}</nav>
  ${S.i18n ? '<button type="button" class="lang" aria-label="Switch to English">EN</button>' : ''}
</div></header>
<main>
${src.replace(/<!--[\s\S]*?-->\s*/, '').replace(/\{\{base\}\}/g, BASE)}
</main>
${footer}${S.fab ? fab : ""}
${S.i18n ? `<script src="${BASE}js/i18n.js" defer></script>` : ""}
<script src="${BASE}js/site.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, f), html.replace(/\n{2,}/g, '\n'));
}

/* 品牌色：site.json 的三個顏色寫進 site.css 和後台（有的話），選定配色後只改 site.json */
const HEX = /^#[0-9a-f]{6}$/i;
if ([S.color, S.colorDeep, S.colorSoft].every(c => HEX.test(c || ''))) {
  const cssPath = path.join(OUT, 'css', 'site.css');
  fs.writeFileSync(cssPath, fs.readFileSync(cssPath, 'utf8').replace(/--brand:#[0-9a-f]{6}; --brand-deep:#[0-9a-f]{6}; --brand-soft:#[0-9a-f]{6};/i, `--brand:${S.color}; --brand-deep:${S.colorDeep}; --brand-soft:${S.colorSoft};`));
  const admin = path.join(OUT, 'admin', 'index.html');
  if (fs.existsSync(admin)) fs.writeFileSync(admin, fs.readFileSync(admin, 'utf8').replace(/--accent: #[0-9a-f]{6}; --accent-text: #[0-9a-f]{6}; --accent-soft: #[0-9a-f]{6};/i, `--accent: ${S.color}; --accent-text: ${S.colorDeep}; --accent-soft: ${S.colorSoft};`));
}
/* 搜尋引擎：有網域才產生 sitemap */
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n${S.domain ? `Sitemap: ${url('sitemap.xml')}\n` : ''}`);
if (S.domain) fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(f => !hidden(f)).map(f => `  <url><loc>${esc(url(f))}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`產生 ${pages.length} 頁 → site/${S.domain ? '' : '（還沒有網域：沒產生 sitemap.xml、分享網址）'}`);
