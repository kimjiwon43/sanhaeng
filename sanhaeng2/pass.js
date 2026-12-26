'use strict';
// One purchase opens every trail in the store app, which brings a shop (SanhaengShop).
// The web demo (<html data-demo>, see store/web.cjs) has no shop: it locks the same trails for new players and points to the full game.
// Any other page, such as the ONE store and PC editions, locks nothing.
// The store decides who owns the pass, so it is never written into the save or a transfer code.
// Google's reviewers cannot buy, so a review code typed into 기록 옮기기 opens every trail on that device, in any order. Only its hash is here.
const Pass=(()=>{
 const FREE=3,T=(...s)=>Relay.say(...s),shop=()=>globalThis.SanhaengShop;
 let state={owned:false,price:''},note='',waiting=false,wish='';
 const REVIEW='8b136c7959111a89231658a132444fb93c5bd08ab1e4acdd79e081ef3d1a3ff8',mark='sanhaeng2.review';let review=false;try{review=localStorage.getItem(mark)===REVIEW}catch{}
 const read=()=>{try{state={...state,...JSON.parse(shop().state())}}catch{}};
 if(shop())read();
 const demo=()=>document.documentElement?.dataset?.demo!==undefined&&save.from==='demo';
 const open=()=>shop()?state.owned===true||review:!demo();
 const locked=r=>r>=FREE&&!open();
 const notes={
   pending:()=>T('결제 승인을 기다리고 있어요. 승인되면 바로 열려요.','Waiting for the payment to clear. Trails open as soon as it does.','正在等待付款确认，确认后立即开放。'),
   failed:()=>T('결제하지 못했어요. 잠시 뒤 다시 시도해 주세요.','The purchase did not go through. Try again shortly.','购买未完成，请稍后重试。'),
   offline:()=>T('스토어에 연결할 수 없어요. 인터넷을 확인해 주세요.','Cannot reach the store. Check your connection.','无法连接商店，请检查网络。'),
   none:()=>T('이 계정에서 구매 기록을 찾지 못했어요.','No purchase found on this account.','此账号没有购买记录。')
 };
 // Called by the app after every answer from the store.
 function update(next){
   const had=open();if(waiting)Metrics.log('pass_'+wish,{result:next.owned===true?'owned':next.note||'cancel',price:next.price||state.price});waiting=false;state={...state,owned:next.owned===true,price:next.price||state.price};note=notes[next.note]?next.note:'';
   if(!had&&open()){note='';ping(88);if(mode==='rangePass')Traverse.act('rangeList')}
   else if(mode==='rangePass')Traverse.act('rangePass')
 }
 function view(){
   const b=(s,id,gold)=>btn(s,id,gold);
   if(!shop())return panel(T('체험판은 여기까지예요','That’s the end of the demo','试玩版到此为止'),
     T('산마다 1~3번 코스는 계속 즐길 수 있어요.','Trails 1–3 of every range stay open.','每座山前3条路线可继续畅玩。')+'<small>'+T('정식판에서는 산마다 4~10번, 어려운 35개 코스가 이어져요','The full game goes on with trails 4–10 of every range: 35 harder trails','正式版还有每座山第4–10条，共35条高难路线')+'<br>'+T('PC 정식판을 준비하고 있어요','The full PC version is on its way','PC正式版正在准备中')+'</small>',
     b(T('코스 목록','Trail list','路线列表'),'rangeList',true),b(T('다른 산 오르기','Climb another range','攀登其他山'),'rangeHub'));
   return panel(T('다섯 산 전체 열기','Open all five ranges','开放五山全部路线'),
     T('산마다 3번 코스까지 무료예요.','Trails 1–3 of every range are free.','每座山前3条路线免费。')+'<small>'+T('산마다 4~10번, 어려운 35개 코스가 열려요','Opens trails 4–10 of every range: 35 harder trails','开放每座山第4–10条，共35条高难路线')+'<br>'+T('한 번만 결제 · 선물도 광고 없이 바로 받기 · 오프라인 플레이','Pay once · Gifts without watching ads · Plays offline','一次付费 · 礼物免看广告直接领 · 可离线')+'</small>'+(note?'<small class="passNote" role="status">'+notes[note]()+'</small>':''),
     b(waiting?T('스토어 확인 중…','Checking the store…','正在连接商店…'):T('전체 열기','Open everything','开放全部')+(state.price?' · '+text(state.price):''),'rangeBuy',true),
     b(T('구매 복원','Restore purchase','恢复购买'),'rangeRestore'),b(T('코스 목록','Trail list','路线列表'),'rangeList'))
 }
 const text=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 function ask(what){if(!shop()||waiting)return;note='';waiting=true;wish=what;Metrics.log('pass_tap',{what});Traverse.act('rangePass');try{shop()[what]()}catch{update({owned:state.owned,note:'failed'})}}
 async function reviewer(code){
   if(!shop())return false;
   const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(code).trim())))].map(b=>b.toString(16).padStart(2,'0')).join('');
   if(h!==REVIEW)return false;
   review=true;try{localStorage.setItem(mark,h)}catch{}return true
 }
 return {FREE,open,locked,reviewer,update,view,buy:()=>ask('buy'),restore:()=>ask('restore'),get reviewing(){return review},get shop(){return !!shop()},get owned(){return !!shop()&&state.owned===true}};
})();
