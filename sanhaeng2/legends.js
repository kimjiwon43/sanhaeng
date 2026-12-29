'use strict';
// The daily stamp card and the legendary companions its shards open.
// Seven stamps go round again; a missed day never takes a stamp away. One ad a day pays the same reward again.
const Legends=(()=>{
 const T=(...s)=>Relay.say(...s);
 const card=[{nuts:30},{hearts:3},{nuts:50},{wood:3,ore:3},{nuts:80},{hearts:5},{nuts:100,shards:5}];
 const list=[
  {id:'haetae',need:15,name:['해태','Haetae','獬豸'],line:['재앙을 막는 수호신','Guardian against disaster','驱灾的守护神'],gives:{shield:1,crack:.5}},
  {id:'tiger',need:30,name:['백호','White Tiger','白虎'],line:['산을 지키는 하얀 호랑이','The white keeper of the mountains','守山的白虎'],gives:{hp:1,land:3}},
  {id:'phoenix',need:50,name:['봉황','Phoenix','凤凰'],line:['다시 날아오르는 불새','The bird that always rises','浴火重生之鸟'],gives:{phoenix:1,nut:10}}
 ];
 const byId=Object.fromEntries(list.map(l=>[l.id,l]));
 const whole=v=>Number.isInteger(v)&&v>=0?v:0;
 const shards=()=>whole(save.shards),has=id=>!!save.legends?.includes?.(id);
 const current=()=>has(save.legend)?byId[save.legend]:null,gives=()=>current()?.gives||{};
 // A clock set back gives nothing new.
 const state=()=>({day:whole(save.stamp?.day),n:whole(save.stamp?.n),again:!!save.stamp?.again});
 const due=()=>dayKey()>state().day;
 const reward=n=>({...card[n%7],shards:1+(card[n%7].shards||0)});
 const words={nuts:n=>T('도토리 ','Acorns ','橡果 ')+n,hearts:n=>T('하트 ','Hearts ','爱心 ')+n,wood:n=>T('목재 ','Wood ','木材 ')+n,ore:n=>T('광석 ','Ore ','矿石 ')+n,shards:n=>T('전설의 조각 ','Legend shards ','传说碎片 ')+n};
 const list_=r=>Object.entries(r).map(([k,v])=>words[k](v)).join(' · ');
 function pay(r){
   for(const k of ['nuts','wood','ore','shards'])if(r[k])save[k]=whole(save[k])+r[k];
   if(r.hearts)Hearts.add(r.hearts);
   [76,81,88,93].forEach((n,i)=>ping(n,.25,.05,.07*i))
 }
 let note='';
 function show(){
   const s=state(),open=due(),n=open?s.n:Math.max(0,s.n-1),done=open?s.n%7:n%7+1;
   ui.innerHTML='<section class="panel stampPanel"><h2>'+T('출석 체크','Daily stamps','每日签到')+'</h2><div class="stampCard">'+card.map((r,i)=>'<div class="'+(i<done?'got':i===done&&open?'now':'')+'"><b>'+(i+1)+T('일','','天')+'</b>'+(i<done?'<u>✓</u>':'<small>'+Object.entries(r).map(([k,v])=>words[k](v)).join('<br>')+'</small>')+'</div>').join('')+'</div><small role="status">'+(note||(open?T('오늘 보상 · ','Today · ','今日奖励 · ')+list_(reward(s.n)):T('내일 또 만나요!','See you tomorrow!','明天见！')))+'</small>'+Ads.note()+
     (open?btn(T('출석하고 받기','Stamp and collect','签到领取'),'stamp-take',true):s.again?'':Ads.button('ad-stamp',T('광고 보고 한 번 더 받기','Watch an ad to get it again','看广告再领一次')+'<small>'+list_(reward(n))+'</small>',false))+
     btn(T('전설의 동료','Legendary companions','传说伙伴')+'<small>'+T('조각 ','Shards ','碎片 ')+shards()+' · '+T('매일 1개, 7일째 6개','1 a day, 6 on day 7','每天1个，第7天6个')+'</small>','legends')+btn(T('홈','Home','首页'),'home')+'</section>'
 }
 function room(){
   ui.innerHTML='<section class="panel legendPanel"><h2>'+T('전설의 동료','Legendary companions','传说伙伴')+'</h2><small role="status">'+(note||T('동물 동료와 함께 데려갈 수 있어요','Comes along with your animal friend','可与动物伙伴同行'))+'<br>'+T('조각 ','Shards ','碎片 ')+shards()+'</small>'+
     list.map(l=>{const got=has(l.id),on=current()===l;
       return '<article class="'+(got?'':'far')+'"><canvas width="72" height="72" data-legend="'+l.id+'"></canvas><div><b>'+T(...l.name)+'</b><small class="lore">'+T(...l.line)+'</small><small class="gives">'+Heroes.tell(l.gives)+'</small></div><button data-id="legend-'+l.id+'" class="'+(got||shards()<l.need?'':'gold')+'" aria-pressed="'+on+'" '+(!got&&shards()<l.need?'disabled':'')+'>'+(got?on?T('쉬게 하기','Rest','休息'):T('함께 가기','Bring','同行'):T('부르기','Call','召唤')+'<small>'+T('조각 ','Shards ','碎片 ')+Math.min(shards(),l.need)+'/'+l.need+'</small>')+'</button></article>'}).join('')+
     row(btn(T('출석 체크','Daily stamps','每日签到'),'stamp'),btn(T('홈','Home','首页'),'home'))+'</section>';
   for(const el of ui.querySelectorAll('[data-legend]'))drawFriend(el.getContext('2d'),el.dataset.legend,36,36,72,0,1)
 }
 function act(id){
   if(id==='stamp'||id==='legends'){note='';screens(id);return}
   if(id==='stamp-take'){
     if(mode!=='stamp'||!due())return;
     const s=state(),r=reward(s.n);save.stamp={day:dayKey(),n:s.n+1,again:false};pay(r);store();
     Metrics.log('stamp',{n:s.n+1});note=T('받았어요! ','Got ','已领取！')+list_(r);screens('stamp');return
   }
   const l=byId[id.slice(7)];if(!l||mode!=='legends')return;
   if(has(l.id))save.legend=save.legend===l.id?'':l.id;
   else{if(shards()<l.need)return;save.shards-=l.need;save.legends=[...(save.legends||[]),l.id];save.legend=l.id;Metrics.log('legend',{who:l.id});note=T(...l.name)+T(' 합류!',' joins you!','加入！');[72,79,84,91,96].forEach((n,i)=>ping(n,.4,.06,.09*i))}
   store();screens('legends')
 }
 // The day's reward once more. The ad finishes on the same day's card or pays that card all the same.
 function again(){
   const s=state();if(due()||s.again||!s.n)return;
   Ads.watch(()=>{if(mode==='stamp')show()},()=>{const r=reward(s.n-1);save.stamp={...save.stamp,again:true};pay(r);note=T('한 번 더 받았어요! ','Got it again: ','再次领取！')+list_(r);if(mode==='stamp')show()},false)
 }
 // On the first visit of a day the card opens by itself, but never over a new player's first climb.
 function greet(){if(mode==='home'&&due()&&location.search!=='?qa'&&!save.trip&&(save.wins||save.guided)){note='';screens('stamp')}}
 const link=()=>btn(T('출석','Stamps','签到')+(due()?' <i class="dot" aria-label="'+T('받을 보상 있음','reward waiting','有奖励')+'"></i>':''),'stamp');
 function follow(id,x,y,dir,t,size=44){if(byId[id])drawFriend(c,id,clamp(x,-W/2+24,W/2-24),y+Math.sin(t*2.6)*4,size,t,dir)}
 const valid=s=>(s.shards==null||Number.isInteger(s.shards)&&s.shards>=0)&&(s.legends==null||Array.isArray(s.legends)&&s.legends.every(k=>byId[k]))&&(s.stamp==null||Number.isInteger(s.stamp.day)&&Number.isInteger(s.stamp.n)&&s.stamp.n>=0);
 return {list,current,gives,due,show,room,act,again,greet,link,follow,valid,reward,shards}
})();
