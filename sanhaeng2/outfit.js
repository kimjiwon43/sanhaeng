'use strict';
// New pattern book. Three wearable slots are independent of the original tools.
const Outfit=(()=>{
 const T=Relay.say,tr=s=>T(...s.split('|'));
 const slots=['모자|Headwear|帽子','망토|Capes|披风','장신구|Charms|饰品'];
 // id, slot, rank, optional craft counter, amount, price (nuts / wood / ore), dye, name, effect
 const items=[
 ['cap',0,1,'',0,[4,1,0],'#67dbc1','솔잎 모자|Pine cap|松针帽','정밀 착지 범위 +3|Precision +3|精准范围 +3'],
 ['hood',1,2,'',0,[10,2,1],'#ff7577','새벽 망토|Dawn cape|晨曦披风','착지 범위 +4|Landing width +4|落地范围 +4'],
 ['pine',2,2,'',0,[9,2,1],'#f5ba5b','솔방울 부적|Pine charm|松果符','출발 안전줄 +1|Start with one extra rope|出发安全绳 +1'],
 ['star',0,3,'stars',10,[15,3,2],'#ffcb43','별빛 베레모|Star beret|星光贝雷帽','별 획득 범위 +7|Star reach +7|摘星范围 +7'],
 ['moss',1,4,'friends',4,[16,4,2],'#97db50','숲지기 망토|Ranger cape|护林披风','동물 구조 범위 +9|Rescue reach +9|救援范围 +9'],
 ['bell',2,4,'rings',6,[18,2,4],'#73e4ff','은방울|Silver chime|银铃','종주 고리 입력 시간 연장|Longer ring window on traverses|延长穿环时间'],
 ['snow',0,5,'',0,[23,4,4],'#99d6ff','눈꽃 털모자|Snow cap|雪花帽','태백산 눈사태와 붕괴 +1초|Avalanches and cracks +1s|雪崩和崩塌 +1秒'],
 ['wind',1,6,'',0,[26,5,4],'#729cf8','바람막이|Windbreaker|防风衣','바람 세기 −50%|Wind −50%|风力 −50%'],
 ['coal',2,7,'',0,[24,4,5],'#ff9161','광부의 등불|Miner lamp|矿灯','24구간마다 광석 +2|2 ore every 24 steps|每24步矿石 +2'],
 ['hawk',0,8,'',0,[28,5,6],'#e590fe','매깃 모자|Falcon hat|鹰羽帽','정밀 착지마다 +35점|+35 per precise landing|精准落地 +35分'],
 ['maple',1,9,'rings',32,[32,6,4],'#ff9253','단풍 날개|Maple wings|枫叶翼','종주 고리마다 +200점|+200 per traverse ring|每次穿环 +200分'],
 ['jade',2,10,'friends',20,[35,5,7],'#6de7ac','옥빛 나침반|Jade compass|翡翠罗盘','구조마다 도토리 +2|2 acorns per rescue|每次救援 +2橡果'],
 ['crown',0,11,'stars',70,[42,7,8],'#ffe682','일출 왕관|Dawn crown|朝阳冠','별 하나당 +150점|+150 per star|每颗星 +150分'],
 ['aurora',1,13,'',0,[48,9,7],'#58ebd8','오로라 숄|Aurora shawl|极光披肩','정밀 4연속마다 안전줄 +1|Rope every 4 precise jumps|连续精准4次 +1绳'],
 ['comet',2,15,'',0,[55,8,10],'#d6a3ff','혜성 훈장|Comet medal|彗星勋章','착지마다 +30점 · 별빛 잔상|+30 per landing · Star trail|每步 +30分 · 星轨']
 ].map(([id,slot,level,stat,min,cost,dye,name,desc])=>({id,slot,level,stat,min,cost,dye,name,desc}));
 const byId=Object.fromEntries(items.map(i=>[i.id,i]));
 const field=()=>save.outfit??={made:{},wear:[],stars:0,friends:0,rings:0};
 function validate(f){
   return f&&typeof f.made==='object'&&f.made&&Array.isArray(f.wear)&&f.wear.length<=3&&
     ['stars','friends','rings'].every(n=>Number.isInteger(f[n])&&f[n]>=0)&&
     f.wear.every((id,slot)=>id==null||byId[id]?.slot===slot&&f.made[id]===true)
 }
 const thresholds=[0,1,2,3,4,5,7,9,12,15,18,22,26,30,35];
 const experience=()=>Object.keys(save.traverse?.best||{}).length+(save.wins||0);
 const level=()=>thresholds.filter(v=>experience()>=v).length;
 const open=i=>level()>=i.level&&(!i.stat||field()[i.stat]>=i.min);
 const load=()=>field().wear.filter((id,n)=>byId[id]?.slot===n&&field().made[id]);
 function apply(a){
   a.outfit=load();
   if('ropes' in a){
     a.tools=Object.fromEntries(save.slots.map(id=>[id,save.tools[id]]));
     if(a.tools.rope)a.ropes++;
   }
   if(a.outfit.includes('pine')){
     if('ropes' in a)a.ropes++;else a.rope++
   }
 }
 const link=()=>btn('✦ '+T('의상 공방','Outfit studio','服装工坊')+' · Lv.'+level()+'<small>'+Object.keys(field().made).length+'/15 · '+T('제작 가능','Ready','可制作')+' '+items.filter(i=>!field().made[i.id]&&open(i)&&afford(i)).length+'</small>','dress');
 const icons={stars:'★',friends:'♥',rings:'◎'};
 const stock=()=>[save.nuts,save.wood,save.ore];
 const afford=i=>i.cost.every((v,j)=>stock()[j]>=v);
 const resource=a=>T('도토리','Nuts','橡果')+' '+a[0]+' · '+T('목재','Wood','木材')+' '+a[1]+' · '+T('광석','Ore','矿石')+' '+a[2];
 let tab=0,selected=0,origin='shop';
 function enter(){
   origin=mode;mode='dress';ui.dataset.mode=mode;
   const next=items.find(i=>open(i)&&!field().made[i.id])||items.find(i=>field().wear.includes(i.id));
   tab=next?.slot??0;selected=items.indexOf(next||items[0]);draw()
 }
 function back(){
   if(origin==='rangeHub'||origin==='rangeList'||origin==='rangeWin')Traverse.screen(origin);
   else screens('shop')
 }
 function draw(note='',removed=false){
   const f=field(),i=items[selected],owned=f.made[i.id],equipped=f.wear[tab]===i.id;
   const unlock='Lv.'+i.level+(i.stat?' · '+icons[i.stat]+' '+f[i.stat]+'/'+i.min:'');
   const intro=T('다음 단계까지 완등','Summits to next level','升级还需登顶');
   const preview=f.wear.slice();if(!removed)preview[tab]=i.id;
   ui.innerHTML='<section class="panel atelier"><header><strong>'+T('의상 공방','Outfit studio','服装工坊')+'　Lv.'+level()+'</strong>'+btn(T('돌아가기','Back','返回'),'dressBack')+'</header>'+
    '<div class="rack"><canvas width="150" height="120"></canvas><div><b>'+tr(i.name)+'</b><small>'+tr(i.desc)+'</small><small>'+(removed?T('해제','Removed','卸下'):T('미리보기','Preview','预览'))+' · '+(level()===15?'MAX':intro+' '+(thresholds[level()]-experience()))+'</small></div></div>'+
    '<p>'+resource(stock())+'</p><nav>'+slots.map((s,n)=>btn(tr(s),'dressTab'+n,n===tab)).join('')+'</nav>'+
    '<div class="swatches">'+items.map((v,n)=>v.slot===tab?'<button data-id="dressPick'+n+'" aria-label="'+tr(v.name)+'" aria-pressed="'+(i===v)+'"><canvas width="40" height="40" data-pattern="'+n+'"></canvas><small>'+(f.wear[tab]===v.id?'◆':f.made[v.id]?'✓':open(v)?'＋':'Lv.'+v.level)+'</small></button>':'').join('')+'</div>'+
    '<small role="status">'+(note||(!open(i)?T('해금 조건','Requires','条件')+'　'+unlock:owned?tr(i.name):resource(i.cost)))+'</small>'+
    (owned?btn(equipped?T('해제','Remove','卸下'):T('장착','Equip','装备'),'dressWear',!equipped):'<button class="gold" data-id="dressCraft" '+(!open(i)||!afford(i)?'disabled':'')+'>'+T('제작 후 장착','Craft & wear','制作并穿戴')+'</button>')+
    '<small>'+T('새 코스 출발 시 적용 · 별, 구조, 고리 실적은 종주에서 누적','Equip before starting. Earn stars, rescues and rings in Five Ranges.','出发时生效。五山穿越累计星星、救援与穿环。')+'</small></section>';
   const ctx=ui.querySelector('.rack canvas').getContext('2d');
   TrailSquirrel.draw(ctx,83,105,83,'idle',0,preview);
   for(const el of ui.querySelectorAll('[data-pattern]')){
     const v=items[+el.dataset.pattern],s=el.getContext('2d');
     s.scale(1.55,1.55);s.translate(13,13);
     accessory(s,v,0,0,true)
   }
 }
 function act(id){
   if(id==='dress'){enter();return}
   if(mode!=='dress')return;
   const f=field(),i=items[selected];
   if(id==='dressBack'){back();return}
   if(/^dressTab[012]$/.test(id)){
     tab=+id.at(-1);selected=items.findIndex(v=>v.slot===tab&&v.id===f.wear[tab]);
     if(selected<0)selected=items.findIndex(v=>v.slot===tab)
   }else if(id.startsWith('dressPick')){
     const n=Number(id.slice(9));if(items[n]?.slot!==tab)return;selected=n
   }else if(id==='dressCraft'){
     if(!open(i)||f.made[i.id]||!afford(i))return;
     save.nuts-=i.cost[0];save.wood-=i.cost[1];save.ore-=i.cost[2];
     f.made[i.id]=true;f.wear[tab]=i.id;
     store();draw(T('제작 완료','Crafted','制作完成')+' · '+tr(i.name));
     [72,79,84,91].forEach((v,j)=>ping(v,.25,.05,.07*j));
     ui.querySelector('.rack').classList.add('crafted');return
   }else if(id==='dressWear'&&f.made[i.id]){
     f.wear[tab]=f.wear[tab]===i.id?null:i.id;store();draw('',!f.wear[tab]);return
   }
   draw()
 }
 function accessory(g,i,x,y,icon=false){
   const edge='#28192e',dye=i.dye,shine='#fff7c6';
   const rect=(u,v,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x+u),Math.round(y+v),w,h)};
   if(i.hero&&i.slot!==1){own(i.id,rect,edge,dye,shine,icon?2:1);return}
   if(i.slot===0){
     rect(-8,-3,16,6,edge);rect(-6,-6,12,5,edge);
     rect(-5,-5,10,4,dye);rect(-7,-2,14,4,dye);
     rect(-9,1,20,3,edge);rect(-8,2,18,1,shine);
     if(i.id==='snow'){rect(-3,-10,6,5,edge);rect(-2,-9,4,4,shine);rect(-8,1,16,2,'#eeffff')}
     if(i.id==='star'){rect(-8,-4,10,4,dye);rect(2,-4,2,5,shine);rect(1,-3,4,2,shine)}
     if(i.id==='cap'){rect(7,2,6,2,edge);rect(7,2,5,1,dye);rect(0,-7,3,2,edge)}
     if(i.id==='hawk')for(let j=0;j<6;j++)rect(-5-j,-3-j,3,2,j%2?shine:'#8157aa');
     if(i.id==='crown')for(const u of [-6,0,6]){rect(u-1,-8,3,7,dye);rect(u-1,-8,2,2,shine);rect(u-1,-3,2,2,'#e74754')}
   }else if(i.slot===1){
     for(let j=0;j<14;j++){
       const w=8+Math.floor(j*.67);
       rect(-w+5,j-6,w,1,edge);
       rect(-w+6,j-6,w-2,1,j===12?shine:dye);
       rect(-w+9,j-6,2,1,'#32103850')
     }
     rect(-5,-7,11,3,edge);rect(-4,-6,9,2,dye);rect(2,-6,2,2,shine);
     if(i.id==='moss')for(let n=0;n<4;n++)rect(-9+n*3,1+Math.abs(2-n),2,2,'#4a8838');
     if(i.id==='wind')for(let n=0;n<3;n++)rect(-7+n,4-n*3,6,1,shine);
     if(i.id==='hood')rect(-4,-3,3,4,'#a12b42');
     if(i.id==='mapleCape')for(let n=0;n<4;n++){rect(-9+n*3,5-n*3,3,3,'#c33a22');rect(-8+n*3,4-n*3,1,1,shine)}
     if(i.id==='nutCape')for(let n=0;n<5;n++)rect(-10+n*2.6,6-n*2.4,2,2,n%2?'#fff0d0':'#a8622e');
     if(i.id==='beanCape')for(let n=0;n<3;n++){rect(-9+n*2,5-n*4,7,1,'#ffffff');rect(-4+n*2,4-n*4,2,1,'#ffffff')}
     if(i.id==='inkCape')for(const [u,v] of [[-8,5],[-4,2],[-6,-1],[-1,4],[-1,-3]])rect(u,v,1,1,'#ffe98a');
     if(i.id==='aurora'||i.id==='maple')for(let j=0;j<5;j++)rect(-10+j*2,5-j,2,3,i.id==='aurora'?'#a8bcff':'#ffd040')
   }else{
     if(icon){rect(-1,-9,2,8,edge);rect(0,-9,1,6,shine)}
     const r=icon?2:1;
     if(i.id==='pine'){
       for(let j=0;j<7;j++){
         const w=(j<2?2:j<5?4:7-j)*r;
         rect(-w,(j-3)*r,w*2,r,edge);rect(-w+r,(j-3)*r,2*w-2*r,r,j%2?dye:'#cc7624')
       }
       rect(-2*r,-4*r,4*r,r,'#96ce64');return
     }
     if(i.id==='bell'){
       rect(-3*r,-2*r,6*r,5*r,edge);rect(-2*r,-2*r,r*4,4*r,dye);
       rect(-4*r,2*r,8*r,r,shine);rect(-r,3*r,2*r,r,dye);rect(-r,-4*r,2*r,2*r,shine);return
     }
     if(i.id==='coal'){
       rect(-3*r,-3*r,6*r,7*r,edge);rect(-2*r,-2*r,4*r,4*r,dye);rect(-r,-r,2*r,3*r,shine);
       rect(-3*r,-3*r,6*r,r,'#b3775a');rect(-2*r,3*r,4*r,r,dye);return
     }
     if(i.id==='comet'){
       for(let j=0;j<4;j++)rect(-r*(5-j),-r*(4-j),r*3,r,j%2?dye:'#c68af3');
       rect(-r,-4*r,2*r,8*r,dye);rect(-4*r,-r,8*r,2*r,dye);rect(-r,-r,2*r,2*r,shine);return
     }
     for(let j=-3;j<=3;j++){
       const w=4-Math.abs(j);
       rect(-w*r,j*r,2*w*r,r,edge);rect((-w+1)*r,j*r,(w*2-2)*r,r,dye)
     }
     rect(-r,-r,r,2*r,shine);
     if(i.id==='bell'||i.id==='coal')rect(-2*r,3*r,4*r,r,shine)
   }
 }
 // Hats and charms only one hiker can wear. A cape keeps the common cut and adds its pattern in accessory().
 function own(id,rect,edge,dye,shine,r){
   if(id==='mapleHat'){for(let j=0;j<9;j++){rect(-1-j,-13+j*1.6,3+j*2,2,edge);rect(-j,-13+j*1.6,1+j*2,2,j%3===1?'#ffb13c':dye)}rect(-10,1,21,3,edge);rect(-9,2,19,1,'#ffb13c');rect(0,-15,3,3,'#ffd24a')}
   else if(id==='nutHelm'){for(let j=-4;j<=4;j++){rect(j*2,-9+Math.abs(j),2,3,edge);rect(j*2.4,-8+Math.abs(j),1,2,'#d8c07a')}rect(-9,-5,19,8,edge);rect(-8,-4,17,6,dye);for(let j=0;j<6;j++)rect(-7+j*3,-4+j%2*2,1,2,'#d8c07a');rect(-9,2,19,2,'#5a3520')}
   else if(id==='beanBand'){rect(-9,-3,19,6,edge);rect(-8,-2,17,4,dye);for(let j=0;j<4;j++)rect(-6+j*4,-1+j%2,2,2,shine);rect(-13,0,5,3,edge);rect(-12,1,4,1,dye);rect(0,-7,2,5,'#2f7a45');rect(-4,-10,5,4,edge);rect(-3,-9,3,2,'#a8e05a');rect(1,-11,6,4,edge);rect(2,-10,4,2,'#a8e05a')}
   else if(id==='inkHat'){rect(-15,1,31,3,edge);rect(-14,1,29,1,'#5b5870');rect(-6,-11,13,13,edge);rect(-5,-10,11,11,dye);rect(-5,-10,2,11,'#5b5870');rect(-6,-2,13,2,'#8f86c9');rect(8,4,1,6,'#e9d27a')}
   else if(id==='mapleCharm'||id==='inkCharm'||id==='nutCharm'){
     rect(-3*r,-2*r,6*r,6*r,edge);rect(-2*r,-r,4*r,4*r,dye);rect(-2*r,-3*r,4*r,2*r,edge);
     if(id==='mapleCharm'){rect(-2*r,-r,r,3*r,shine);rect(-r,2*r,2*r,r,edge);rect(-r,-3*r,2*r,r,'#e8542c')}
     else if(id==='inkCharm'){rect(-r,0,2*r,2*r,'#ffd24a');rect(-2*r,-3*r,4*r,r,'#e94f6a')}
     else{rect(-r,-3*r,2*r,2*r,'#6b3a22');rect(0,-3*r,r,r,'#e0a060');rect(-2*r,r,4*r,r,'#ffcf7a')}
   }else if(id==='beanCharm'){for(let j=0;j<5;j++){const w=[4,4,3,2,1][j]*r;rect(-w,(j-2)*r,w*2,r,edge);if(w>r)rect(-w+r,(j-2)*r,w*2-2*r,r,j%2?'#4fb06a':dye)}rect(-r/2,-4*r,r,2*r,edge)}
 }
 function layer(g,eq,x,y,slot){
   if(!eq?.length)return;
   // Own gear comes last in the list and hides an outfit in the same place; both effects still count.
   const id=eq.filter(k=>(byId[k]||Heroes.gearById[k])?.slot===slot).at(-1);
   if(id){
     const v=byId[id]||Heroes.gearById[id];
     g.save();g.translate(30,46);
     if(slot===0)accessory(g,v,x+5,y-29);
     if(slot===1)accessory(g,v,-8,y-12);
     if(slot===2)accessory(g,v,x+5,y-12);
     g.restore()
   }
 }
 return {accessory,validate,apply,field,load,level,link,act,back,layer,items,open}
})();
