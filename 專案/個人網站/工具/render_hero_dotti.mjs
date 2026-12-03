// 重新產生首頁封面的丁點 site/assets/dotti/hero.webp 的原始渲染（PNG，1360 × 1600）。
// 用法（在 專案/個人網站 執行）：node 工具/render_hero_dotti.mjs <輸出資料夾>
// 模型讀 ../丁點/丁點 DOTTI 3D.html；渲染頁 工具/render_hero_dotti.html（pose() 抬腳＋傾斜，shot() 截圖）。
// 輸出 g.png（睜眼）、g_w.png（眨眼，網站用這張）。之後的後製（往下移 120px 讓腳出框、放大到呆毛和照片頭頂同高、
// 放進 1640 × 1600 再縮成 820 × 800 webp）照 README「資料」表 hero.webp 那列。
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const OUT = process.argv[2] || '.';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = path.resolve(here, '../../丁點/丁點 DOTTI 3D.html');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
await p.route('http://r.local/**', r => r.fulfill({ path: new URL(r.request().url()).pathname === '/model.html' ? MODEL : path.join(here, 'render_hero_dotti.html'), contentType: 'text/html' }));
await p.goto('http://r.local/render.html');
await p.waitForFunction(() => window.READY, null, { timeout: 90000 });
const res = await p.evaluate(() => {
  pose({ foot: -1, lift: 28, tilt: -10 });
  const v = { yaw: -10, pitch: 3, dist: 170, ty: 48, tx: 4 };
  return { g: shot({ ...v, wink: false }, 1360, 1600), g_w: shot({ ...v, wink: true }, 1360, 1600) };
});
for (const [k, d] of Object.entries(res)) fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(d.split(',')[1], 'base64'));
console.log('saved', Object.keys(res).join(', '), 'to', OUT);
await b.close();
