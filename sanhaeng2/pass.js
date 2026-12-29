'use strict';
// Trails 4-10 of the five ranges open one by one for acorns. Nothing in the game costs money.
// The web demo (<html data-demo>, see store/web.cjs) keeps them closed for new players and points to the full game.
// The paid PC edition, store reviewers and fixed-input test pages have every trail open.
// A review code typed into 기록 옮기기 opens every trail on that device, in any order. Only its hash is here.
const Pass=(()=>{
 const FREE=3,PRICES=[80,120,160,220,280,350,450],T=(...s)=>Relay.say(...s);
 const REVIEW='8b136c7959111a89231658a132444fb93c5bd08ab1e4acdd79e081ef3d1a3ff8',mark='sanhaeng2.review';let review=false;try{review=localStorage.getItem(mark)===REVIEW}catch{}
 const demo=()=>document.documentElement?.dataset?.demo!==undefined&&save.from==='demo';
 const price=r=>PRICES[r-FREE]||0;
 // A trail someone already climbed or started before build 72 stays open, and so do all of them for someone who played the web edition before it became a demo.
 const opened=(k,r)=>!!save.trails?.includes?.(k*10+r)||!!save.traverse?.best?.[k*10+r]||save.traverse?.trips?.[k]?.r===r;
 const locked=(k,r)=>r>=FREE&&!review&&!globalThis.desktop&&location.search!=='?qa'&&save.from!=='full'&&(demo()||!opened(k,r));
 let at=[0,FREE];
 function ask(k,r){at=[k,r]}
 function view(name){
   const [k,r]=at;
   if(demo())return panel(T('체험판은 여기까지예요','That’s the end of the demo','试玩版到此为止'),
     T('산마다 1~3번 코스는 계속 즐길 수 있어요.','Trails 1–3 of every range stay open.','每座山前3条路线可继续畅玩。')+'<small>'+T('정식판에서는 산마다 4~10번, 어려운 35개 코스가 이어져요','The full game goes on with trails 4–10 of every range: 35 harder trails','正式版还有每座山第4–10条，共35条高难路线')+'</small>',
     btn(T('코스 목록','Trail list','路线列表'),'rangeList',true),btn(T('다른 산 오르기','Climb another range','攀登其他山'),'rangeHub'));
   const cost=price(r),short=cost-save.nuts;
   return panel(name+' · '+(r+1),T('도토리로 새 코스를 열어요. 한 번 열면 계속 오를 수 있어요.','Open this trail with acorns. It stays open for good.','用橡果开放新路线，永久有效。')+'<small>'+T('보유 도토리 ','You have ','持有橡果 ')+save.nuts+(short>0?' · '+T(short+'개 더 필요해요',short+' more needed','还差'+short):'')+'</small>'+(short>0?'<small>'+T('산행, 출석 체크, 주민 의뢰로 모을 수 있어요','Earn them on hikes, daily stamps and requests','可通过登山、签到和委托获得')+'</small>':''),
     '<button data-id="rangeOpen" class="gold" '+(short>0?'disabled':'')+'>'+T('코스 열기 · 도토리 ','Open trail · Acorns ','开放路线 · 橡果 ')+cost+'</button>',btn(T('코스 목록','Trail list','路线列表'),'rangeList'))
 }
 function buy(){
   const [k,r]=at,cost=price(r);if(demo()||!locked(k,r)||save.nuts<cost)return -1;
   save.nuts-=cost;(save.trails??=[]).push(k*10+r);store();Metrics.log('trail_open',{range:k+1,trail:r+1});ping(88,.2);ping(95,.2,.04,.06);return r
 }
 async function reviewer(code){
   if(!globalThis.SanhaengAdMob)return false;
   const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(code).trim())))].map(b=>b.toString(16).padStart(2,'0')).join('');
   if(h!==REVIEW)return false;
   review=true;try{localStorage.setItem(mark,h)}catch{}return true
 }
 const valid=t=>Array.isArray(t)&&t.every(n=>Number.isInteger(n)&&n>=0&&n<50);
 return {FREE,price,locked,ask,view,buy,valid,reviewer,get reviewing(){return review}};
})();
