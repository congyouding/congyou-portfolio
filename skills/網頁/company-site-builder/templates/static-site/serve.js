'use strict';
/* 本機預覽：node serve.js → http://localhost:8093（只給這台電腦看；找不到的網址回 404 頁） */
const http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'site'), PORT = +process.env.PORT || 8093;
const T = {'.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.txt':'text/plain', '.xml':'application/xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.pdf':'application/pdf'};
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIR, path.normalize(p));
  if (!f.startsWith(DIR)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => {
    if (e) { r.writeHead(404, {'Content-Type':T['.html']}); return r.end(fs.readFileSync(path.join(DIR, '404.html'))); }
    r.writeHead(200, {'Content-Type':T[path.extname(f)] || 'application/octet-stream'}); r.end(b);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`預覽：http://localhost:${PORT}`));
