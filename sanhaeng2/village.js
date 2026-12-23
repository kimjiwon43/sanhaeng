'use strict';
const Village=(()=>{
 const species={hare:'산토끼',tit:'박새',fox:'붉은여우',deer:'제주 노루',bear:'반달가슴곰',owl:'수리부엉이'};
 const gear={boots:'접지 등산화',rope:'매듭 장갑',pouch:'채집 가방'};
 const fittings={
   boots:['탄성 깔창','1 돌진 · 자동 도약과 공중 보정',[90,10,15]],
   rope:['황동 고리','2 고정 · 네 칸 바람과 붕괴 방지',[95,18,8]],
   pouch:['자철석 안감','3 자석 · 여섯 칸 별과 동물 수집',[110,14,14]]
 };
 function toggle(k,on){
   save.slots=save.slots.filter(id=>id!==k);
   if(on)save.slots.push(k);
   save.equipped=save.slots.at(-1)||''
 }
 const goals=['첫 8개 발판 통과','솔숲길 완등','화강암길 완등','한라산 완등','지리산 완등','월출산 완등'];
 const buildings=['목공소','대장간','숲속 정원'];
 const perks=['완등할 때마다 목재 +2','완등할 때마다 광석 +2','동료 친밀도 보너스 +1'];
 const fmt=r=>'도토리 '+r[0]+' · 목재 '+r[1]+' · 광석 '+r[2];
 const stock=()=>[save.nuts,save.wood,save.ore];
 const afford=r=>r.every((v,i)=>v<=stock()[i]);
 function pay(r){if(!afford(r))return false;save.nuts-=r[0];save.wood-=r[1];save.ore-=r[2];return true}
 function init(){
   save.storyClaims??={};
   const old=save.bird||save.flags.includes(0);
   save.wood??=0;save.ore??=0;save.built??=0;
   save.bonds??={hare:save.wins?1:0,tit:old?1:0,fox:save.flags.includes(1)?1:0};
   save.bonds.owl??=save.wolWins?1:0;
   save.bonds.bear??=save.jiriWins?1:0;
   save.bonds.deer??=save.hallaWins?1:0;
   save.tools??={boots:0,rope:0,pouch:0};
   save.pet??=old?'tit':save.wins?'hare':'';
   save.equipped??='';
   const previous=Array.isArray(save.slots)?save.slots:[save.equipped];
   save.slots=[...new Set(previous.filter(k=>Object.hasOwn(gear,k)&&save.tools[k]>0))];
   save.equipped=save.slots.at(-1)||'';
   save.mods??={};save.receipts??=[];
 }
 const tier=x=>x>=12?3:x>=5?2:x>0?1:0;
 function setup(a){
   a.pet=save.pet;a.bond=tier(save.bonds[a.pet]);a.tool=save.equipped;a.rank=save.tools[a.tool]||0;
   a.gear={};a.mods={};
   for(const k of save.slots){
     if(!save.tools[k])continue;
     a.gear[k]=save.tools[k];
     if(save.mods[k])a.mods[k]=true
   }
   if(a.pet==='tit')a.rope++;
   a.wood=0;a.ore=0;
 }
 const effect=(id,n)=>({boots:'착지 여유 +'+(2+n)+'px',rope:'로프 속도 −'+(6+n*6)+'%',pouch:'8칸 이상 · 목재와 광석 각 +'+n,owl:'바람 −'+(10*n)+'%',bear:'완등 도토리 +'+5*n,deer:'붕괴 시간 +'+(n*.5).toFixed(1)+'초',hare:'붕괴 시간 +'+(n*.4).toFixed(1)+'초',tit:'안전줄 +1 · 바람 −'+(n*8)+'%',fox:'별 획득 범위 +'+(n*3)+'px'})[id];
 const rewardAt=i=>i%4===0?(i%8===0?'ore':'wood'):null;
 function landed(a){
   const k=rewardAt(a.i);
   if(!k)return '';
   const extra=a.route==='forest'&&k==='wood'||a.route==='cliff'&&k==='ore';
   const v=1+(extra?1:0);
   a[k]=(a[k]||0)+v;
   return (k==='wood'?'목재':'광석')+' +'+v;
 }
 function finish(a,win){
   const notes=[];
   const wood=(a.wood||0)+(win&&save.built>=1?2:0),ore=(a.ore||0)+(win&&save.built>=2?2:0);
   const extra=a.i>=8?(a.gear?.pouch??(a.tool==='pouch'?a.rank:0)):0;
   save.wood+=wood+extra;save.ore+=ore+extra;
   notes.push('목재 +'+(wood+extra)+'　광석 +'+(ore+extra));
   if(a.pet&&a.i>=8){
     const before=save.bonds[a.pet],add=(win?2:1)+(save.built>=3?1:0);
     save.bonds[a.pet]=Math.min(12,before+add);
     if(before<12)notes.push(species[a.pet]+' 친밀도 +'+(save.bonds[a.pet]-before));
   }
   for(const [id,ok] of [['hare',a.i>=8],['tit',win&&a.route==='forest'],['fox',win&&a.route==='cliff'],['deer',win&&a.halla],['bear',win&&a.jiri],['owl',win&&a.wol]]){
     if(ok&&!save.bonds[id]){
       save.bonds[id]=1;notes.push(species[id]+' 합류!');
       if(!save.pet)save.pet=id
     }
   }
   a.loot=notes.join(' · ');
 }
 function plan(){
   const h=save.hut,b=save.built;
   if(h<3)return [names[h+1],info[h],[cost[h],0,0]];
   if(b<3)return [buildings[b],perks[b],[[65,8,4],[100,8,12],[140,16,16]][b]];
 }
 const recipe=id=>price(id,save.tools[id]);
 function price(id,n){
   if(n>=3||n<0)return;
   const m=[1,3,6][n];
   return [[12,42,85][n],(id==='rope'?3:2)*m,(id==='boots'?2:1)*m]
 }
 const button=(label,id,off=false)=>'<button data-id="'+id+'" '+(off?'disabled':'')+'>'+label+'</button>';
 function card(id,title,desc,action,note=''){
   return '<article><canvas width="80" height="80" data-art="'+id+'"></canvas><div><b>'+title+'</b><small>'+desc+'</small>'+note+'</div>'+action+'</article>'
 }
 const tales={
   hare:['긴 뒷발로 눈밭을 뛰어요.','혼자 뛰던 산토끼가 여덟 번째 바위에서 나를 기다렸다.','토끼가 발을 두 번 굴렸다. 바로 앞 바위에 금이 가 있었다.','우리만의 신호를 배운 아기 토끼들이 줄지어 고개를 넘었다.'],
   tit:['나무 구멍에 둥지를 틀어요.','박새가 내 배낭에서 빨간 실 한 올을 뽑아 갔다.','빨간 실 끝을 따라가니 비바람에 기운 둥지가 보였다.','함께 엮은 둥지에서 첫 새끼가 날았다. 빨간 실은 내 배낭에 다시 묶였다.'],
   fox:['귀를 세워 풀 속 소리를 들어요.','붉은여우가 별빛을 따라 풀밭을 빙빙 돌았다.','별인 줄 알았던 빛은 길 잃은 반딧불 한 마리였다.','여우와 함께 반딧불을 냇가에 데려다줬다. 강둑 가득 별이 켜졌다.'],
   deer:['풀잎과 어린 나뭇순을 먹어요.','제주 노루가 안개 속에서 짧게 울었다. 발밑은 낭떠러지였다.','노루의 작은 발자국을 따라 안개를 벗어나는 샛길을 찾았다.','길목마다 돌탑을 세웠다. 이제 안개가 내려도 누구나 마을로 돌아올 수 있다.'],
   bear:['가슴에 밝은 반달무늬가 있어요.','반달곰이 빈 꿀단지를 들고 숲 가장자리에 앉아 있었다.','곰과 함께 벌통 옆에 꽃씨를 뿌렸다. 첫 싹이 돋았다.','꿀단지가 가득 찬 날, 곰은 가장 작은 한 병을 내 배낭에 넣어 줬다.'],
   owl:['깃털이 부드러워 조용히 날아요.','수리부엉이가 구름다리 끝에서 달을 올려다봤다.','달 없는 밤에도 길을 찾도록 부엉이가 별 세 개를 짚어 줬다.','우리 둘의 별자리를 천문대 벽에 그렸다. 밤길에도 이젠 겁이 나지 않는다.']
 };
 function journal(k,notice=''){
   const xp=save.bonds[k],level=tier(xp),claimed=save.storyClaims[k]||0;
   const chapters=[1,5,12].map((need,j)=>{
     const open=level>j,done=claimed&(1<<j);
     return '<section><strong>'+['첫 만남','작은 약속','평생 친구'][j]+'</strong>'+
       (open?'<p>'+tales[k][j+1]+'</p>'+(done?'<small>선물을 받았어요</small>':button('도토리 +'+[3,7,15][j]+' 받기','gift-'+k+'-'+j)):'<small>친밀도 '+need+'에서 열려요</small>')+'</section>'
   }).join('');
   ui.innerHTML='<div class="panel village journal"><header><b>동물 도감</b>'+button('동료 목록','pets')+'</header>'+
     card(k,species[k],tales[k][0],'','<small>'+(level?'친밀도 '+xp+'/12 · '+effect(k,level):goals[Object.keys(species).indexOf(k)])+'</small>')+
     '<small role=status>'+(notice||'동행하여 8칸 이상 오르면 친밀도가 올라요.')+'</small>'+chapters+'</div>';
   drawFriend(ui.querySelector('canvas').getContext('2d'),k,40,40,70,0)
 }
 function show(tab,notice='',preview=false){
   let body='';
   if(tab==='hut'){
     const p=plan();
     const stage=save.hut+save.built;
     body='<section><strong>'+(preview?'미리보기 · '+p[0]:[...names,...buildings][stage]+' · '+stage+'/6')+'</strong>'+
       (p?'<p>다음 확장 · '+p[0]+'</p><small>'+p[1]+'</small><p>'+fmt(p[2])+'</p>'+row(button(preview?'현재 모습':'확장 미리보기',preview?'hut':'preview'),button('건설하기','build',!afford(p[2]))):'<p>모든 시설을 완성했어요!</p>'+button('장비 만들기','shop'))+'</section>';
   }else if(tab==='pets'){
     body+='<div class="bondtime">'+button('동료 탐험 · 별 찾기','trek')+'</div>';
     body+='<strong>동물 도감 · '+Object.keys(species).filter(k=>save.bonds[k]).length+'/6</strong>';
     if(save.bonds.owl){
       const taken=save.starDate===dayKey();
       body+='<div class="bondtime">'+button(taken?'오늘의 별 관측 완료':'달빛 천문대 · 별 관측으로 광석 +2','observe',taken)+'</div>'
     }
     if(save.bonds.bear){
       const taken=save.honeyDate===dayKey();
       body+='<div class="bondtime">'+button(taken?'오늘의 꿀 교환 완료':'양봉장 · 꿀 수확 후 도토리 +10','honey',taken)+'</div>'
     }
     if(save.pet){
       const done=save.playDate===dayKey(),max=save.bonds[save.pet]>=12;
       body+='<div class="bondtime">'+button(done?'오늘 함께 놀았어요':species[save.pet]+(save.pet==='bear'?'과':'와')+' 놀기 · '+(max?'도토리 +5':'친밀도 +1'),'playfriend',done)+'</div>'
     }
     for(const [j,id] of Object.keys(species).entries()){
       const xp=save.bonds[id],lv=tier(xp);
       body+=card(id,species[id]+(lv?' · Lv.'+lv:''),lv?effect(id,lv):goals[j],'<aside>'+button(!lv?'미발견':save.pet===id?'동행 중':'동행','pet-'+id,!lv||save.pet===id)+button((save.storyClaims[id]||0)<(1<<lv)-1?'도감 ★':'도감','story-'+id)+'</aside>',lv?'<small>친밀도 '+xp+'/12 · '+(xp<5?'5에서 성장':xp<12?'12에서 성장':'최고 단계')+'</small>':'')
     }
   }else{
     body+=Outfit.link()+button('보석 세공','gems')+'<small>'+Relay.say('종주에도 등산화 착지 보정 · 장갑 안전줄 +1 · 가방 완등 재료 보너스','Five Ranges · Boots widen landings, gloves add a rope and bags add materials.','五山穿越 · 鞋子扩大落点，手套增加安全绳，背包增加材料。')+'</small>';
     body+='<div class="bench"><b>동시 장착 '+save.slots.length+'/3</b>　'+(notice||'제작하면 자동으로 장착해요')+'</div>';
     for(const id of Object.keys(gear)){
       const n=save.tools[id],r=recipe(id),active=save.slots.includes(id);
       const [item,skill,cost]=fittings[id],mod=save.mods[id];
       body+='<div class="kit '+(active?'wear':'')+'">'+card(id,(active?'◆ ':'')+gear[id]+(n?' · Lv.'+n:''),effect(id,n||1),
       '<aside>'+(n?button(active?'해제':'장착','equip-'+id):'')+(r?button(n?'강화':'제작','make-'+id,!afford(r)):'')+'</aside>',
       '<small class="ability">'+skill+'</small>'+(r?'<small>'+fmt(r)+'</small>':'<small>최고 단계</small>'))+
       '<div class="socket"><div>'+item+' · 사용 +1회<small>'+(mod?'결합 완료':n<2?'장비 Lv.2부터 제작 가능':fmt(cost))+'</small></div>'+
       (mod?'◆':button('제작','mod-'+id,n<2||!afford(cost)))+'</div></div>'
     }
     const lines=save.receipts.map(({k,n,mod})=>Object.hasOwn(gear,k)?'<small>'+(mod?fittings[k][0]:gear[k]+' Lv.'+Number(n))+'　'+fmt(mod?fittings[k][2]:price(k,n-1))+'</small>':'');
     if(lines.length)body+='<section><strong>최근 제작 기록</strong>'+lines.join('')+'</section>'
   }
   const hint=tab==='hut'?'솔숲길은 목재, 화강암길은 광석을 더 줘요.':tab==='pets'?'8칸 이상 동행하면 친밀도 +1 · 완등 시 +2':'부속품은 장착한 장비에 자동 적용돼요.';
   ui.innerHTML='<div class="panel village"><header><b>솔바람 마을</b>'+button('마을로','town')+'</header><p>'+fmt(stock())+'</p><nav>'+[['hut','마을'],['pets','동료'],['shop','공방']].map(([id,name])=>button(name,id,id===tab&&!notice)).join('')+'</nav>'+(tab==='pets'?'':'<canvas class=room width=240 height=116 aria-label="마을 공방"></canvas>')+body+'<small role=status>'+(notice||hint)+'</small>'+(save.trip?'<small>새 동료와 장비는 다음 출발부터 적용돼요.</small>':'')+'</div>';
   if(preview)ui.querySelector('nav button').disabled=false;
   if(tab!=='pets')drawWorkshop(ui.querySelector('.room'),save.hut+save.built+Number(preview),tab==='hut'&&!!notice);
   for(const node of ui.querySelectorAll('[data-art]')){
     const ctx=node.getContext('2d'),id=node.dataset.art;ctx.imageSmoothingEnabled=false;
     if(species[id])drawFriend(ctx,id,40,40,70,0);else drawCraft(ctx,id,40,40,66)
   }
 }
 function action(id){
   const [op,k]=id.split('-');let message='';
   if(mode==='pets'&&Object.hasOwn(tales,k)){
     if(op==='story'){journal(k);return true}
     if(op==='gift'){
       const j=Number(id.split('-')[2]);
       if(!Number.isInteger(j)||j<0||j>=tier(save.bonds[k])||(save.storyClaims[k]&(1<<j)))return true;
       save.storyClaims[k]=(save.storyClaims[k]||0)|(1<<j);
       const n=[3,7,15][j];save.nuts+=n;store();ping(91);journal(k,'도토리 +'+n+' · 보유 '+save.nuts);return true
     }
   }
   if(id==='observe'){
     if(mode==='pets'&&save.bonds.owl&&save.starDate!==dayKey()){
       save.starDate=dayKey();save.ore+=2;store();[79,83,86,91].forEach((n,i)=>ping(n,.4,.04,.09*i));
       show('pets','수리부엉이와 별똥별을 찾았어요! 광석 +2')
     }
     return true
   }
   if(id==='honey'){
     if(mode==='pets'&&save.bonds.bear&&save.honeyDate!==dayKey()){
       save.honeyDate=dayKey();save.nuts+=10;store();ping(85);ping(92,.3,.05,.15);show('pets','반달가슴곰이 모은 꿀을 도토리 10개와 바꿨어요.')
     }
     return true
   }
   if(id==='playfriend'&&mode==='pets'&&save.pet&&save.playDate!==dayKey()){
     save.playDate=dayKey();
     if(save.bonds[save.pet]<12)save.bonds[save.pet]++;
     else save.nuts+=5;
     store();ping(81);ping(88,.35,.06,.14);show('pets',species[save.pet]+(save.pet==='bear'?'과':'와')+' 즐겁게 놀았어요!');return true
   }
   if(id==='preview'&&plan()){show('hut','',true);return true}
   if(id==='build'){
     const p=plan();if(p&&pay(p[2])){
       if(save.hut<3)save.hut++;else save.built++;
       store();ping(84,.4);ping(88,.3,.05,.18);show('hut',p[0]+' 완성! '+p[1])
     }return true;
   }
   if(op==='pet'&&species[k]&&save.bonds[k]){save.pet=k;message=species[k]+(k==='bear'?'과':'와')+' 함께 출발해요.'}
   else if(op==='equip'&&gear[k]&&save.tools[k]){const on=!save.slots.includes(k);toggle(k,on);message=gear[k]+(on?' 장착':' 해제')}
   else if(op==='mod'&&Object.hasOwn(gear,k)){
     if(save.mods[k]||save.tools[k]<2||!pay(fittings[k][2]))return true;
     save.mods[k]=true;message=fittings[k][0]+' 결합';ping(91)
   }else if(op==='make'&&gear[k]){
     const r=recipe(k);if(!r||!pay(r))return true;
     save.tools[k]++;toggle(k,true);message=gear[k]+' Lv.'+save.tools[k]+' 장착';ping(84,.35,.06,.12)
   }else return false;
   if(op==='make'||op==='mod'){
     save.receipts.unshift({k,n:save.tools[k],mod:op==='mod'});save.receipts.length=Math.min(save.receipts.length,6)
   }
   const offset=ui.querySelector('.village')?.scrollTop||0;
   store();show(mode,message);
   if(mode==='shop')ui.querySelector('.village').scrollTop=offset;
   return true
 }
 function follow(a,x,y,dir,t,perch,width){
   const id=a.pet||(a.bird?'tit':'');if(!id)return;
   if(width&&id!=='tit'&&id!=='owl'){
     const reach=width/2-6;
     const px=perch==null?x-dir*39:clamp(x-dir*39,perch-reach,perch+reach);
     drawFriend(c,id,px,y-15,30,t,dir);return
   }
   drawFriend(c,id,clamp(x-dir*52,-W/2+22,W/2-22),y-(id==='owl'?68+Math.sin(t*5)*3:id==='tit'?59:22),id==='tit'?34:41,t,dir)
 }
 function villageArt(y){
   for(let i=0;i<save.built;i++){
     const x=[-161,119,157][i],v=y-3;
     box(x-16,v-23,32,23,ink);box(x-13,v-20,26,20,'#ae5736');
     for(let k=0;k<7;k++)box(x-8-2*k,v-34+2*k,16+4*k,3,k===6?ink:['#d94c30','#247d80','#85aa40'][i]);
     box(x-6,v-15,12,15,ink);box(x-4,v-13,8,7,'#ffcc54')
   }
 }
 function loadout(a){
   const kit=a.gear||(gear[a.tool]?{[a.tool]:a.rank}:{});
   return [species[a.pet],...Object.entries(kit).map(([k,n])=>gear[k]+' Lv.'+n+(a.mods?.[k]?'⁺':''))].filter(Boolean).join(' · ')||'기본 장비'
 }
 return {init,setup,finish,landed,show,action,follow,villageArt,rewardAt,loadout}
})();
