/* 作品頁「丁點影片製作」：拉動比較分鏡和成片。要放在 i18n.js 後面載入。 */
{
const $=i=>document.getElementById(i),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const en=()=>document.documentElement.lang==="en",onLang=f=>new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
/* 拉動比較。只有第一次進到這頁時會動：影片播一次、拉桿輕晃一下，之後都是靜止畫面（重新開分頁才會再動） */
const R=$("range"),F=$("fin"),KEY="dotti-video-moved",wipe=v=>{$("view").style.setProperty("--p",v+"%");R.setAttribute("aria-valuetext",en()?`Storyboard ${Math.round(v)}%`:`分鏡佔 ${Math.round(v)}%`)};
let raf=0,wait=0;const stop=()=>{clearTimeout(wait);cancelAnimationFrame(raf);wipe(+R.value)};
for(const n of["pointerdown","input","change","keydown"])R.addEventListener(n,stop);
onLang(()=>wipe(+R.value));wipe(+R.value);
let moved=calm;try{moved=moved||!!sessionStorage.getItem(KEY)}catch(e){}
if(!moved){const see=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;see.disconnect();try{sessionStorage.setItem(KEY,"1")}catch(e){}
 F.playbackRate=1.2;F.play().catch(()=>{});
 wait=setTimeout(()=>{const base=+R.value,t0=performance.now(),step=t=>{const k=(t-t0)/1700;if(k>=1)return wipe(base);wipe(base+9*Math.sin(k*Math.PI*2)*(1-k*.45));raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)},900)},{threshold:.4});see.observe($("view"))}
}
