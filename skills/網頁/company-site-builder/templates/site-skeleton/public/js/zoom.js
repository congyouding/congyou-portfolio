/* 整頁依視窗寬度等比例縮放
   - 版面以桌機 1920 寬為準。筆電開了 Windows 顯示縮放（例如 125%～150%）時，網站能用的寬度只剩 1400～1500，
     字和按鈕是固定大小，看起來就比桌機大、3D 被擠小。這裡把整頁縮小成和桌機一樣的比例，最小 80%
   - 縮放後：getBoundingClientRect、滑鼠座標、innerWidth／innerHeight 是「畫面上」的大小；style.left、offsetTop、
     CSS 的 px 和 vh／vw 是「縮放前」的大小。用座標定位東西時，畫面上的數字要除以 uiZ()；CSS 的 vh／vw 一律寫成 calc(… / var(--z, 1))
   - 列印不縮放（base.css 的 @media print） */
const UI_BASE_W = 1920, UI_MIN_Z = .8;
let uiZoomV = 1;
const uiZ = () => uiZoomV;
function uiZoomFit() {
  const z = Math.round(Math.max(UI_MIN_Z, Math.min(1, innerWidth / UI_BASE_W)) * 1000) / 1000, h = document.documentElement;
  if (z === uiZoomV && (z === 1 || h.style.zoom)) return;
  uiZoomV = z;
  h.style.zoom = z === 1 ? '' : String(z);
  h.style.setProperty('--z', String(z));
}
/* 換成縮放前的大小：用來設定 style.left／top／width */
const uiRect = el => { const r = el.getBoundingClientRect(), z = uiZoomV; return {left:r.left / z, top:r.top / z, right:r.right / z, bottom:r.bottom / z, width:r.width / z, height:r.height / z}; };
const uiVW = () => innerWidth / uiZoomV, uiVH = () => innerHeight / uiZoomV;
uiZoomFit();
addEventListener('resize', uiZoomFit);   // 最先載入：其他檔案的 resize 處理會拿到新的比例
