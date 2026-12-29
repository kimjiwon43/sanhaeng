'use strict';
// Hearts pay for plays, the way Cookie Run does it: one a play, back by themselves with time, more for acorns.
// They are not the health inside a hike, which the red blocks on the play screen show.
const Hearts=(()=>{
 const MAX=10,EVERY=5*60e3,HOLD=30,GIFT=3,packs={1:50,5:230}; // free hearts, time for one, most a player can hold, hearts for an ad, hearts: acorns
 const T=(...s)=>Relay.say(...s);
 // The paid PC edition plays without a limit. So do fixed-input test pages and store reviewers.
 const free=()=>location.search==='?qa'||Pass.reviewing||!!globalThis.desktop;
 const valid=h=>!!h&&Number.isInteger(h.n)&&h.n>=0&&h.n<=HOLD&&Number.isFinite(h.at);
 // `at` is when the heart now filling began. A clock set back only restarts that heart.
 function sync(){
   const h=valid(save.hearts)?save.hearts:save.hearts={n:MAX,at:Date.now()},now=Date.now();
   if(h.n>=MAX||h.at>now){h.at=now;return h}
   const got=Math.min(MAX-h.n,Math.floor((now-h.at)/EVERY));
   if(got){h.n+=got;h.at=h.n>=MAX?now:h.at+got*EVERY}
   return h
 }
 const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const next=()=>{const h=sync();return free()||h.n>=MAX?'':clockText(Math.max(1,Math.ceil((h.at+EVERY-Date.now())/1000)))};
 function spend(){
   if(free())return true;
   const h=sync();
   if(!h.n){Metrics.log('heart_empty',{from:mode});screens('hearts');return false}
   h.n--;store();return true
 }
 function buy(n){
   const cost=packs[n],h=sync();if(!cost||save.nuts<cost||h.n+n>HOLD)return;
   save.nuts-=cost;h.n+=n;store();Metrics.log('heart_buy',{n});ping(88,.2);ping(95,.2,.04,.06);show()
 }
 // An ad brings hearts only while they still fit in the free ten.
 function gift(){Ads.watch(()=>{if(mode==='hearts')show()},()=>{const h=sync();h.n=Math.min(HOLD,h.n+GIFT);Metrics.log('heart_ad',{n:GIFT});ping(88,.2);ping(95,.2,.04,.06);if(mode==='hearts')show()})}
 function add(n){const h=sync();h.n=Math.min(HOLD,h.n+n)}
 // The heart is drawn, not typed: phones replace ♥ with a wider glyph of their own.
 const amount=()=>free()?'∞':sync().n+'/'+MAX,count=()=>'♥ '+amount();
 const chip=()=>'<button class="hearts" data-id="hearts" aria-label="'+T('하트','Hearts','爱心')+'"><span><i class="pixHeart"></i><b data-heart="n">'+amount()+'</b></span><small data-heart="t">'+next()+'</small></button>';
 const status=()=>{if(free())return T('하트 걱정 없이 마음껏 올라요','Climb as much as you like','尽情攀登，不限次数');const t=next();return t?T('다음 하트까지 ','Next heart in ','下一颗爱心 ')+t:T('하트가 가득 찼어요','Hearts are full','爱心已满')};
 function show(){
   const h=sync();
   ui.innerHTML=panel(h.n||free()?T('하트','Hearts','爱心'):T('하트를 다 썼어요','Out of hearts','爱心用完了'),
     '<span class="heartRow" data-heart="row">'+row_()+'</span><b class="heartNow" data-heart="n">'+amount()+'</b><br><span data-heart="s">'+status()+'</span><small>'+(free()?'':T('산행을 시작할 때마다 1개 써요 · 5분마다 1개 차요','Each hike uses 1 · 1 returns every 5 minutes','每次登山用1颗 · 每5分钟恢复1颗')+'<br>')+T('도토리 ','Acorns ','橡果 ')+save.nuts+'</small>'+Ads.note(),
     h.n||free()?btn(T('산행 고르기','Choose a hike','选择登山'),'routes',true):'',
     ...free()?[]:[row(...Object.entries(packs).map(([n,c])=>'<button data-id="heart-'+n+'" '+(save.nuts<c||h.n+ +n>HOLD?'disabled':'')+'><i class="pixHeart"></i> +'+n+'<small>'+T('도토리 ','Acorns ','橡果 ')+c+'</small></button>')),
       '<div class="heartMore">'+(h.n+GIFT<=MAX?Ads.button('ad-heart',T('광고 보고 하트 '+GIFT+'개 받기','Watch an ad for '+GIFT+' hearts','看广告领取'+GIFT+'颗爱心')):'')+'</div>'],
     row(btn(T('마을로','Village','村庄'),'town'),btn(T('홈','Home','首页'),'home')))
 }
 const row_=()=>{const n=free()?MAX:Math.min(MAX,sync().n);return '<i class="pixHeart"></i>'.repeat(n)+'<i class="pixHeart off"></i>'.repeat(MAX-n)};
 let shown=0;
 // Keeps the countdown moving on whatever screen shows it.
 function tick(now){
   if(now-shown<250)return;shown=now;
   const all=ui.querySelectorAll('[data-heart]');if(!all.length)return;
   const was=save.hearts?.n,n=sync().n;
   if(mode==='hearts'&&was!==n){store();show();return}
   for(const e of all){const k=e.dataset.heart,v=k==='n'?amount():k==='t'?next():k==='s'?status():null;if(v!==null&&e.textContent!==v)e.textContent=v}
 }
 return {MAX,valid,sync,spend,add,buy,gift,chip,show,tick,count}
})();
