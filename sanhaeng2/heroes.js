'use strict';
// Four hikers to choose from. Each has its own strength and its own three pieces of gear, paid for in acorns.
// `power` adds up the hiker, the gear worn and the legendary companion; a hike keeps the sum it started with in `perks`.
const Heroes=(()=>{
 const T=(...s)=>Relay.say(...s);
 const face=['     KKK    KKK', '    KoooK  KoooK', '    KoPPK  KoPOK', '    KOPPKKKKOPOK', '    KOPOooooooOKK', '   KOOooooooooooKK', '  KOOOOOOOOOOOOOooK', '  KOOOOOOOOOOOOOOoK', ' KOOOOOOOOOOOOOOOOK', ' KOOObOOOOOOCCCCOOK', 'KOOObOOOOOOCCCCCCOK', 'KOObOOOOOOOCCKKCCCK', 'KOOOOOOOOOOCCKKCCCK', 'KOOOCPPOOOCCCKKCCKKK', 'KbOCCPPCCCCCWWWWWWWK', ' KbCCCCCWWWWWWWWWWK', '  KbCCCWWWWWWWWKWWK', '   KBbCCCCWWWWWKKK', '     KKBBBBBKKK', '       KKKKK'];
 const striped=face.map((r,j)=>j>=4&&j<=8?[...r].map((ch,i)=>'Oo'.includes(ch)&&(i===9||i===10)?'D':ch).join(''):j>=9&&j<=11?r.replace('Ob','DD'):r);
 const tufted=face.map((r,j)=>j===0?'     K      K':j===1?'    KbK    KbK':r);
 const plain=rows=>rows.map(r=>r.replace(/W/g,'o').replace(/C/g,'O'));
 const bands=rows=>plain(rows).map((r,j)=>[...r].map((ch,i)=>'Ob'.includes(ch)&&(j+i*2)%7<2?'D':ch).join(''));
 // `head`, `tail` and `colors` replace the parts of the original hiker, which stays first and default.
 const list=[
  {id:'maple',name:['단풍이','Maple','枫枫'],line:['정중앙 판정 +3 · 바람 −10%','Center +3 · Wind −10%','正中判定 +3 · 风力 −10%'],gives:{precise:3,wind:10}},
  {id:'chestnut',name:['밤톨이','Chestnut','栗栗'],line:['튼튼해요 · 체력 +1','Sturdy · Health +1','结实 · 体力 +1'],gives:{hp:1},head:face,tail:plain,
   colors:{D:'#4b2418',B:'#6f3a1f',b:'#91522b',O:'#b9733c',o:'#d8985a',C:'#f3d3a0',W:'#fff3da',P:'#f0a08a'}},
  {id:'stripe',name:['줄콩이','Stripe','条条'],line:['날렵해요 · 착지 폭 +4','Nimble · Landing +4','敏捷 · 落点 +4'],gives:{land:4},head:striped,tail:bands,
   colors:{D:'#4a2c1c',B:'#8a5a2c',b:'#ad7a3e',O:'#cf9c55',o:'#e6bd78',C:'#f8e2b4',W:'#fffaea',P:'#eda78f'}},
  {id:'ink',name:['먹물이','Inky','墨墨'],line:['알뜰해요 · 도토리 +20%','Thrifty · Acorns +20%','节俭 · 橡果 +20%'],gives:{nut:20},head:tufted,tail:plain,
   colors:{D:'#2a2430',B:'#3d3440',b:'#544750',O:'#6e5d62',o:'#8c787a',C:'#efe6da',W:'#ffffff',P:'#d99a94'}}
 ];
 const byId=Object.fromEntries(list.map(h=>[h.id,h]));
 const current=()=>byId[save.hero]||list[0];
 // Own gear: id, hiker, slot (hat, cape, charm), what each level gives, colour, name.
 const PRICES=[150,400,900];
 const items=[
  ['mapleHat','maple',0,{precise:2},'#e8542c',['단풍잎 고깔','Maple cone hat','枫叶尖帽']],
  ['mapleCape','maple',1,{wind:15},'#ff8a3c',['낙엽 망토','Fallen-leaf cape','落叶披风']],
  ['mapleCharm','maple',2,{nut:8},'#ffd24a',['가을 방울','Autumn bell','秋铃']],
  ['nutHelm','chestnut',0,{shield:1},'#8a5a32',['밤송이 투구','Chestnut-bur helm','栗壳头盔']],
  ['nutCape','chestnut',1,{crack:.3},'#d9a066',['솜이불 망토','Quilt cape','棉被披风']],
  ['nutCharm','chestnut',2,{camp:5},'#c96a3a',['군밤 주머니','Roast-chestnut pouch','糖炒栗袋']],
  ['beanBand','stripe',0,{land:2},'#4fb06a',['새싹 두건','Sprout bandana','嫩芽头巾']],
  ['beanCape','stripe',1,{wind:12},'#7fd0e8',['산들바람 망토','Breeze cape','微风披风']],
  ['beanCharm','stripe',2,{streak:2},'#f4e36a',['콩깍지 팽이','Bean-pod top','豆荚陀螺']],
  ['inkHat','ink',0,{star:4},'#2b2838',['선비 갓','Scholar’s gat','书生笠帽']],
  ['inkCape','ink',1,{starNut:3},'#4b4f9c',['밤하늘 도포','Night-sky robe','夜空道袍']],
  ['inkCharm','ink',2,{nut:10},'#b9a6ff',['복주머니','Lucky pouch','福袋']]
 ].map(([id,hero,slot,gives,dye,name])=>({id,hero,slot,gives,dye,name}));
 const gearById=Object.fromEntries(items.map(i=>[i.id,i]));
 const own=h=>items.filter(i=>i.hero===h.id);
 const level=id=>{const n=save.gear?.[id];return Number.isInteger(n)?Math.min(3,Math.max(0,n)):0};
 const worn=i=>level(i.id)>0&&!save.gearOff?.includes(i.id);
 const wear=h=>own(h).filter(worn).map(i=>i.id);
 const merge=(sum,g,n=1)=>{for(const k in g)sum[k]=Math.round(((sum[k]||0)+g[k]*n)*100)/100;return sum};
 function power(h=current(),legend=true){
   const sum=merge({},h.gives);
   for(const i of own(h))if(worn(i))merge(sum,i.gives,level(i.id));
   return legend?merge(sum,Legends.gives()):sum
 }
 // The same words everywhere: hiker, gear and companion.
 const says={
  precise:n=>T('정중앙 판정 +'+n,'Center +'+n,'正中判定 +'+n),wind:n=>T('바람 −'+n+'%','Wind −'+n+'%','风力 −'+n+'%'),
  hp:n=>T('체력 +'+n,'Health +'+n,'体力 +'+n),land:n=>T('착지 폭 +'+n,'Landing +'+n,'落点 +'+n),nut:n=>T('도토리 +'+n+'%','Acorns +'+n+'%','橡果 +'+n+'%'),
  shield:n=>T('낙석과 솔방울 '+n+'번 막기','Blocks '+n+(n>1?' hits':' hit'),'抵挡落石和松果'+n+'次'),crack:n=>T('무너지는 발판 +'+n+'초','Crumbling ledges +'+n+'s','崩塌踏板 +'+n+'秒'),
  camp:n=>T('쉼터마다 도토리 +'+n,'+'+n+' acorns per camp','每个营地橡果 +'+n),streak:n=>T('정중앙 5연속마다 도토리 +'+n,'+'+n+' acorns per 5 centers','连续5次正中橡果 +'+n),
  star:n=>T('별 획득 범위 +'+n,'Star reach +'+n,'摘星范围 +'+n),starNut:n=>T('별마다 도토리 +'+n,'+'+n+' acorns per star','每颗星橡果 +'+n),
  phoenix:()=>T('한 번 쓰러져도 ♥2로 되살아나요','Rise again once with ♥2','倒下一次可♥2复活')
 };
 const tell=(g,n=1)=>Object.entries(g).map(([k,v])=>says[k](Math.round(v*n*100)/100)).join(' · ');
 const meters=p=>[[T('튼튼','Tough','结实'),1+2*(p.hp||0)+(p.shield||0)],[T('착지','Landing','落点'),1+((p.land||0)+(p.precise||0))/2],[T('안정','Steady','稳定'),1+(p.wind||0)/12+(p.crack||0)/.3],[T('수집','Gather','收集'),1+(p.nut||0)/10+(p.star||0)/4+(p.starNut||0)/3+(p.camp||0)/5+(p.streak||0)/2]]
   .map(([n,v])=>{v=Math.max(1,Math.min(6,Math.round(v)));return '<span>'+n+' <i>'+'■'.repeat(v)+'<s>'+'■'.repeat(6-v)+'</s></i></span>'}).join('');
 let cheer=-9;
 // The bubble over the title hiker follows the canvas scene at every screen size.
 const bubble=()=>'<button id="heroBubble" data-id="hero" aria-label="'+T('캐릭터 고르기','Choose your hiker','选择角色')+'"><span>'+T('캐릭터 고르기','Choose hiker','选择角色')+'</span></button>';
 function place(x,top,bottom){
   const b=document.getElementById('heroBubble');if(!b)return;
   // On short phones the buttons climb over the hiker's boots; the touch area stops above them.
   const foot=document.querySelector('#foot .launchRow');if(foot)bottom=Math.max(top+44,Math.min(bottom,foot.getBoundingClientRect().top-6));
   const at=[Math.round(x),Math.round(top),Math.round(bottom-top)].join();
   if(b.dataset.at===at)return;b.dataset.at=at;
   b.style.left=Math.round(x)+'px';b.style.top=Math.round(top)+'px';b.style.height=Math.round(bottom-top)+'px'
 }
 function show(){
   const me=current();
   ui.innerHTML='<section class="panel heroes"><h2>'+T('누구와 오를까요?','Who will climb?','和谁一起登山？')+'</h2><div class="heroGrid">'+
     list.map(h=>'<button data-id="hero-'+h.id+'" aria-pressed="'+(h===me)+'"><canvas width="120" height="104" data-hero="'+h.id+'"></canvas><b>'+T(...h.name)+'</b><small>'+T(...h.line)+'</small></button>').join('')+
     '</div><div class="heroDo">'+btn(T('꾸미기 · 전용 장비','Dress up · Own gear','装扮 · 专属装备'),'gear')+btn(T('이 친구로 할래요','Climb together','就选它'),'home',true)+'</div></section>';
   paint()
 }
 // The chosen hiker's own gear. Buying or strengthening puts it on; taking it off also takes its effect away.
 function gear(note=''){
   const me=current(),old=ui.querySelector('.gearPanel')?.scrollTop||0;
   ui.innerHTML='<section class="panel gearPanel"><h2>'+T(...me.name)+' · '+T('전용 장비','Own gear','专属装备')+'</h2><div class="gearTop"><canvas width="120" height="104" data-hero="'+me.id+'"></canvas><div class="meters">'+meters(power(me,false))+'</div></div><small role="status">'+(note||T('다람쥐마다 장비가 달라요','Each hiker has its own gear','每只松鼠的装备都不同'))+'<br>'+T('도토리 ','Acorns ','橡果 ')+save.nuts+'</small>'+
     own(me).map(i=>{const n=level(i.id),cost=PRICES[n];
       return '<article><canvas width="40" height="40" data-gear="'+i.id+'"></canvas><div><b>'+T(...i.name)+(n?' Lv.'+n:'')+'</b><small>'+tell(i.gives,n||1)+(n&&cost?' → '+tell(i.gives,n+1).match(/[+−]?[\d.]+\D*$/)[0]:'')+'</small></div><div class="gearDo">'+
         (cost?'<button data-id="gear-buy-'+i.id+'" '+(save.nuts<cost?'disabled':'class="gold"')+'>'+(n?T('강화','Upgrade','强化'):T('구매','Buy','购买'))+'<small>'+T('도토리 ','Acorns ','橡果 ')+cost+'</small></button>':'<b class="gearMax">MAX</b>')+
         (n?'<button data-id="gear-wear-'+i.id+'">'+(worn(i)?T('벗기','Take off','卸下'):T('입기','Wear','穿戴'))+'</button>':'')+'</div></article>'}).join('')+
     row(btn(T('캐릭터','Hikers','角色'),'hero'),btn(T('홈','Home','首页'),'home'))+'</section>';
   for(const el of ui.querySelectorAll('[data-gear]')){const g=el.getContext('2d');g.scale(1.55,1.55);g.translate(13,14);Outfit.accessory(g,gearById[el.dataset.gear],0,0,true)}
   ui.querySelector('.gearPanel').scrollTop=old;paint()
 }
 function trade(id){
   const [,op,k]=id.split('-'),i=gearById[k];if(!i||i.hero!==current().id)return;
   const n=level(k);
   if(op==='buy'){
     const cost=PRICES[n];if(!cost||save.nuts<cost)return;
     save.nuts-=cost;(save.gear??={})[k]=n+1;save.gearOff=(save.gearOff||[]).filter(v=>v!==k);
     store();cheer=now;Metrics.log('gear_buy',{item:k,rank:n+1});[72,79,84,91].forEach((v,j)=>ping(v,.25,.05,.07*j));gear(T(...i.name)+' Lv.'+(n+1)+'!')
   }else if(op==='wear'&&n){save.gearOff=worn(i)?[...(save.gearOff||[]),k]:(save.gearOff||[]).filter(v=>v!==k);store();gear()}
 }
 let painting=false;
 function paint(){if(!painting){painting=true;step()}}
 function step(){
   if(mode!=='hero'&&mode!=='gear'){painting=false;return}
   for(const el of ui.querySelectorAll('[data-hero]')){
     const g=el.getContext('2d'),h=byId[el.dataset.hero],on=h===current();
     g.clearRect(0,0,120,104);TrailSquirrel.draw(g,67,101,76,on&&now-cheer<1.2?'cheer':'idle',now,Outfit.load(),{hero:h})
   }
   requestAnimationFrame(step)
 }
 function act(id){
   if(id==='hero'||id==='gear'){screens(id);return}
   if(id.startsWith('gear-')){if(mode==='gear')trade(id);return}
   const h=byId[id.slice(5)];if(!h)return;
   save.hero=h.id;store();cheer=now;Settings.buzz(12);
   for(const b of ui.querySelectorAll('.heroGrid button'))b.setAttribute('aria-pressed',b.dataset.id===id);
   [76,81,88].forEach((n,i)=>ping(n,.2,.05,.06*i))
 }
 return {list,current,bubble,place,show,gear,act,items,PRICES,gearById,wear,power,tell,level}
})();
