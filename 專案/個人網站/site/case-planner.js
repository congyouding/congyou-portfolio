/* 作品頁「丁點發布管控」的示範排程：全部是假資料。訊息由程式產生，英文寫在這裡；要放在 i18n.js 後面載入。 */
{
const $=i=>document.getElementById(i),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const en=()=>document.documentElement.lang==="en",onLang=f=>new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
/* 2 排程：同主題的短片、長片一起移動；目標週已有主題時兩個對調 */
const DAY={s:["週二","Tue"],l:["週五","Fri"]},KIND={s:["短片","Short"],l:["長片","Long"]},NAME={杯子:"Cup",椅子:"Chair",檯燈:"Lamp"},LAST=4,START={杯子:1,椅子:2,檯燈:3},FIX="杯子";
let wk={...START},sel="椅子",hist=[],drag=null;
const day=k=>DAY[k][+en()],kind=k=>KIND[k][+en()],nm=t=>en()?NAME[t]:t;
let say=null;const tell=f=>{say=f;$("msg").textContent=f()};
const at=w=>Object.keys(wk).find(t=>wk[t]===w);
function board(){$("board").innerHTML=`<span></span><span class="col">${day("s")}</span><span class="col">${day("l")}</span>`+[1,2,3,4].map(w=>{const t=at(w);return `<span class="wk">${en()?"Wk "+w:`第 ${w} 週`}</span>`+["s","l"].map(k=>`<div class="slot" data-w="${w}">${t?`<button type="button" class="cd ${t===FIX?"fixed":""} ${t===sel?"sel":""}" data-t="${t}" data-k="${k}" ${t===FIX?'aria-disabled="true"':""}>${nm(t)}<small>${kind(k)}${en()?", ":"・"}${t===FIX?(en()?"posted":"已發布"):(en()?"draft":"製作中")}</small></button>`:""}</div>`).join("")}).join("");
 $("up").disabled=wk[sel]<=2;$("down").disabled=wk[sel]>=LAST;$("undo").disabled=!hist.length}
const cards=()=>[...$("board").querySelectorAll(".cd")];
const boxes=()=>new Map(cards().map(c=>[c.dataset.t+c.dataset.k,c.getBoundingClientRect()]));
function slide(from){if(calm)return;cards().forEach(c=>{const a=from.get(c.dataset.t+c.dataset.k),b=c.getBoundingClientRect();if(a&&(a.top!==b.top||a.left!==b.left))c.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:"none"}],{duration:320,easing:"cubic-bezier(.22,1,.36,1)"})})}
function move(t,w,k="s"){const from=boxes(),old=wk[t],o=at(w);
 if(w<1||w>LAST||w===old||o===FIX){board();slide(from);if(o===FIX&&w!==old)tell(()=>en()?`${nm(FIX)} is already posted, so week ${w} is taken.`:`${FIX}已經發布，第 ${w} 週不能再排。`);return}
 hist.push({...wk});wk[t]=w;if(o)wk[o]=old;board();slide(from);
 const m=k==="s"?"l":"s";tell(()=>en()?`The ${kind(k).toLowerCase()} video on ${nm(t)} moved to week ${w}, ${day(k)}. The ${kind(m).toLowerCase()} one follows to ${day(m)}.`+(o?` ${nm(o)} goes to week ${old}.`:""):`${t}${kind(k)}改到第 ${w} 週${day(k)}，${kind(m)}跟著改到${day(m)}。`+(o?`${o}換到第 ${old} 週。`:""))}
const pick=t=>{sel=t;board();tell(()=>en()?`${nm(t)} selected. Drag it or use the buttons to change the week.`:`已選「${t}」，拖動或按按鈕都能改週次。`)};
const focusCard=(t,k)=>cards().find(c=>c.dataset.t===t&&c.dataset.k===k)?.focus({preventScroll:true});
const B=$("board");
B.addEventListener("pointerdown",e=>{const c=e.target.closest(".cd:not(.fixed)");if(!c||e.button||e.pointerType==="touch")return;
 const m=cards().find(x=>x.dataset.t===c.dataset.t&&x!==c);drag={c,m,x:e.clientX,y:e.clientY,go:false,w:null};c.setPointerCapture(e.pointerId)});
B.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.go&&Math.hypot(dx,dy)<5)return;
 drag.go=true;drag.c.classList.add("held");drag.m.classList.add("mate");drag.c.style.transform=`translate(${dx}px,${dy}px) rotate(-1deg)`;drag.m.style.transform=`translateY(${dy}px)`;
 const S=[...B.querySelectorAll(".slot")];let best=null,bd=1e9;S.forEach(s=>{const r=s.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-e.clientY);if(d<bd){bd=d;best=s.dataset.w}});
 const b=B.getBoundingClientRect();drag.w=e.clientX<b.left||e.clientX>b.right||bd>70?null:+best;S.forEach(s=>s.classList.toggle("over",+s.dataset.w===drag.w))});
let skip=false;
function drop(ok){if(!drag)return;const d=drag;drag=null;if(!d.go)return;skip=true;setTimeout(()=>skip=false);const{t,k}=d.c.dataset;sel=t;move(t,ok&&d.w?d.w:wk[t],k);focusCard(t,k)}
B.addEventListener("pointerup",()=>drop(true));B.addEventListener("pointercancel",()=>drop(false));
B.addEventListener("click",e=>{if(skip)return;const c=e.target.closest(".cd");if(!c)return;const{t,k}=c.dataset;if(t===FIX){tell(()=>en()?`${nm(FIX)} is already posted and can’t move.`:`${FIX}已經發布，不能移動。`);return}pick(t);focusCard(t,k)});
B.addEventListener("keydown",e=>{const c=e.target.closest(".cd:not(.fixed)"),n={ArrowUp:-1,ArrowDown:1}[e.key];if(!c||!n)return;e.preventDefault();const{t,k}=c.dataset;sel=t;move(t,wk[t]+n,k);focusCard(t,k)});
$("up").onclick=()=>move(sel,wk[sel]-1);$("down").onclick=()=>move(sel,wk[sel]+1);
$("undo").onclick=()=>{const f=boxes();wk=hist.pop();board();slide(f);tell(()=>en()?"Undid the last move.":"已復原上一步。")};
board();const coarse=matchMedia("(pointer:coarse)").matches;
tell(()=>coarse?(en()?"Try it: tap Chair, then “Later”.":"試試看：點椅子，再按「延後一週」。"):(en()?"Try it: drag Chair to week 4.":"試試看：把椅子拖到第 4 週。"));
onLang(()=>{board();if(say)$("msg").textContent=say()});

}
