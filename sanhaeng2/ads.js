'use strict';
// Gifts for watching an ad. Every ad is the player's own choice: nothing plays by itself, and the way on without an ad always comes first.
// Ads exist only where a store page brings a bridge (SanhaengAds).
// Everywhere else, as on the web and on PC, nothing here shows.
const Ads=(()=>{
 const T=(...s)=>Relay.say(...s),link=()=>globalThis.SanhaengAds;
 const CALM=3,DAILY=20,AGAIN=3,LATER=5; // first plays without the small offers, gifts a day, plays until the next backpack after a yes and after a no
 let state='',place='',quiet=false,told='';
 const whole=(v,d)=>Number.isInteger(v)&&v>=0?v:d;
 const plays=()=>whole(save.plays,(save.wins||0)+Object.keys(save.traverse?.best||{}).length);
 const today=()=>save.gifts?.day===dayKey()?whole(save.gifts.n,0):0;
 const has=()=>!!link();
 // Going on, tripled acorns and the daily stamp are open from the very first play; the backpack and hearts wait a little.
 function can(calm=true){
   if(save.offers===false||calm&&plays()<CALM||today()>=DAILY)return false;
   try{return !!link()?.can('rewarded')}catch{return false}
 }
 const busy=()=>state==='show'||state==='check';
 const notes={
   show:()=>T('광고를 불러오고 있어요…','Loading the ad…','正在加载广告…'),
   check:()=>T('보상을 확인하고 있어요…','Checking the reward…','正在确认奖励…'),
   skipped:()=>T('광고를 끝까지 보면 받을 수 있어요.','Watch to the end to get it.','看完广告即可获得。'),
   none:()=>T('지금은 볼 수 있는 광고가 없어요.','No ad is available right now.','暂时没有可播放的广告。'),
   failed:()=>T('보상을 확인하지 못했어요.','The reward could not be confirmed.','无法确认奖励。')
 };
 const note=()=>state&&place===mode?'<small class="passNote" role="status">'+notes[state]()+'</small>':'';
 const clear=()=>{if(!busy())state=''};
 function button(id,ad,calm=true){
   if(busy()||!can(calm))return '';
   const key=mode+plays();if(told!==key){told=key;Metrics.log('ad_offer',{place:mode})}
   return '<button data-id="'+id+'" class="gift'+(calm?'':' main')+'">▶ '+ad+'</button>'
 }
 // Pays once, and only after the ad server confirms it.
 async function watch(redraw,pay,calm=true){
   if(busy()||!can(calm))return;
   const paid=()=>{save.gifts={day:dayKey(),n:today()+1};state='';pay();store()};
   place=mode;
   state='show';redraw();let got='failed';
   try{got=await link().rewarded(()=>{state='check';redraw()})}catch{}
   Metrics.log('ad',{kind:'rewarded',result:got,place});
   if(got==='paid')paid();else{state=notes[got]?got:'failed';redraw()}
 }

 // The keeper's backpack waits on the mountain list. Leaving without it is a no, and needs no tap.
 function pack(){const p=save.keeper;return p&&typeof p==='object'&&Number.isInteger(p.left)?p:save.keeper={left:AGAIN}}
 function played(){save.plays=plays()+1;const p=pack();if(!p.on&&!p.held&&--p.left<=0)p.on=true}
 let seen=false;
 function backpack(){
   const p=pack(),what=T('안전줄 +1 · 체력 +1','Rope +1 · Health +1','安全绳 +1 · 体力 +1');
   if(p.held)return '<small class="passNote" role="status">'+T('배낭을 챙겼어요 · 다음 산행에 ','Backpack ready · next hike: ','背包已备好 · 下次登山 ')+what+'</small>';
   if(!p.on||plays()<CALM)return '';
   const name=T('산장지기의 배낭 ','the keeper’s backpack','山屋主人的背包'),tail='<small>'+what+'</small>';
   const b=button('ad-pack',T('광고 보고 '+name+'받기','Watch an ad for '+name,'看广告领取'+name)+tail);
   if(b)seen=true;
   return b+note()
 }
 // Called for every ordinary hike. Returns whether the backpack goes along.
 function leave(fits){
   const p=pack(),with_=p.held&&fits;
   if(with_)save.keeper={left:AGAIN};else if(p.on&&seen&&!busy())save.keeper={left:LATER};
   seen=false;return with_
 }
 function act(id){
   const a=run,here=mode;
   if(id==='ad-heart'&&here==='hearts')Hearts.gift();
   else if(id==='ad-pack'&&here==='routes'){
     const show=()=>{if(mode!=='routes')return;const top=ui.querySelector('.panel')?.scrollTop||0;screens('routes');const q=ui.querySelector('.panel');if(q)q.scrollTop=top};
     watch(show,()=>{save.keeper={left:AGAIN,held:true};ping(88,.2);ping(95,.2,.04,.06);show()})
   }else if(id==='ad-rescue'&&here==='spent')
     watch(()=>{if(mode==='spent'&&run===a)screens('spent')},()=>{if(mode==='spent'&&run===a)rescued(a)},false);
   else if(id==='ad-stamp'&&here==='stamp')Legends.again();
   else if(id==='ad-nuts'&&here==='win'&&!a.tripled){
     const show=()=>{if(mode==='win'&&run===a)screens('win')};
     watch(show,()=>{a.tripled=true;save.nuts+=2*a.reward;ping(88,.2);ping(95,.2,.04,.06);show()},false)
   }
 }
 return {has,can,busy,note,clear,button,watch,played,backpack,leave,act,get quiet(){return quiet},set quiet(v){quiet=v}};
})();
