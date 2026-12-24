'use strict';
const Lantern=(()=>{
 const P=Passage,T=Relay.say;
 const title=()=>T('등불 대장정','Lantern Trek','灯火远征');
 const stories=[
 ['성벽 틈에서 여우가 낡은 열쇠를 찾았어요.','Fox found an old key in the fortress wall.','狐狸在城墙缝里发现了一把旧钥匙。'],
 ['박새가 얼음 위에 작은 발자국을 남겼어요.','A songbird left tiny tracks on the frozen lake.','山雀在冰面上留下了小小的脚印。'],
 ['물이 빠질 때 노루가 지나간 길이 드러나요.','Low water reveals the deer’s trail.','退潮时，小鹿走过的路露出来了。'],
 ['반달곰의 동굴이 계곡 건너로 이어져요.','Bear’s tunnels reach the far side of the valley.','黑熊的洞穴通向山谷对岸。'],
 ['부엉이가 바람을 타고 마지막 불씨를 날려요.','Owl carries the last ember on the wind.','猫头鹰乘风送来最后的火种。']
 ];
 const acts=()=>[
   T('새벽 배달','First light','晨光'),T('노을 징검길','Sunset steps','晚霞石径'),T('달빛 행렬','Moon parade','月光巡游')
 ];
 const descriptions=()=>[
   T('등불을 지고 올라요. 전망대마다 체력 +1','Deliver the lights. Each lookout restores 1 HP.','护送灯火。每个观景台恢复1点体力。'),
   T('노을 발판은 착지 후 흔들려요. 중앙 3연속마다 안전줄 +1','Amber steps sway. Three precise landings earn a rope.','橙色踏板会摇动。连续精准落地3次获得安全绳。'),
   T('달 조각을 모아요. 3개마다 다음 4칸 바람과 붕괴 방지','Collect moons. Every third shields four steps from wind and cracks.','收集月牙。每3枚可防风和防塌4步。')
 ];
 const rules=()=>[
   T('⚷ 열쇠를 얻으면 문이 열려요','⚷ Key opens all gates','⚷ 钥匙打开所有门'),
   T('❄ 얼음은 끝까지 미끄러져요','Ice slides until blocked','冰面滑到尽头'),
   T('물은 매번 바뀌어요. 썰물에만 진입','Water switches each turn. Enter at low tide','水位每步切换，低潮可进入'),
   T('보라색 동굴은 서로 연결돼요','Violet caves connect','紫色洞穴互通'),
   T('바람이 화살표 쪽 빈칸으로 밀어요','Wind pushes into open ground','风把你推向箭头方向的空地')
 ];
 const data=()=>save.lantern??={best:{},summits:0};
 const cleared=()=>Object.keys(data().best).length;
 const completed=()=>data().summits===15;
 const progress=()=>cleared()+'/120';
 const medals=()=>Object.keys(data().medals||{}).length;
 const trim=()=>btn(T('축제 장식','Festival lights','节日灯饰')+' '+(data().decor===false?'OFF':'ON'),'ltDecor');
 function garland(x,y,n){
   const colors=['#ff8956','#6eddf6','#fec04b','#8add88','#dca3ff'];
   for(let i=0;i<5;i++){
     const u=x+(i-2)*30,v=y+Math.round(8-i*(i-4)*-2+Math.sin(now*2+i));
     box(u-15,v-3,30,2,ink);
     if(i>=n)continue;
     box(u-7,v-3,14,21,ink);box(u-6,v,12,13,colors[i]);
     box(u-4,v+2,8,9,'#fff9bb');box(u-1,v+18,3,6,colors[i])
   }
 }
 function display(y){
   if(!save.lantern||save.lantern.decor===false||data().summits<3)return;
   garland(-89,y-111,Math.floor(data().summits/3))
 }
 const current=()=>Math.min(119,cleared());
 let board,tip='',mark=-1,region=0;
 function entry(){
   return '<button class="ltEntry" data-id="lantern">✦ '+title()+'</button>'
 }
 function open(){
   region=Math.min(4,Math.floor(data().summits/3));
   screens('lantern')
 }
 function hub(){
   const d=data(),n=cleared(),k=Math.min(4,Math.floor(d.summits/3)),leg=Math.min(14,d.summits);
   const climb=n===(leg+1)*8,done=completed(),index=leg%3;
   const primary=done?btn(T('등불 축제','Festival','灯火节'),'ltFestival',true):
     climb?save.trip?btn(T('산행 이어가기','Continue hike','继续登山'),'continue',true):
       btn(T('정상으로','Ascend','登顶')+' · '+acts()[index],'ltClimb',true):
       btn((d.active?T('이어서','Resume','继续'):T('출발','Set out','出发'))+' · '+(n+1)+'/120','ltGo',true);
   const cards=badges.map(([name],i)=>{
     const v=clamp(n-i*24,0,24);
     return '<button class="ltCard '+(i===k?'active':'')+'" data-id="ltRegion'+i+'" '+(i>k?'disabled':'')+'><b>'+name+'</b><span>'+v+'/24</span><progress max="24" value="'+v+'"></progress></button>'
   }).join('');
   const msg=done?T('다섯 산의 등불이 모두 켜졌어요.','All five ranges are aglow.','五座山的灯火都亮了。'):
     climb&&save.trip&&save.trip.run.leg!==leg?T('기존 산행을 먼저 마쳐 주세요.','Finish your current hike first.','请先完成当前登山。'):
     climb?descriptions()[index]:T(...stories[k]);
   ui.innerHTML='<section class="panel ltHub"><h2>'+title()+'</h2><div class="ltCount">◆ '+progress()+'　▲ '+d.summits+'/15　★ '+medals()+'/120</div><div class="ltCards">'+cards+'</div><p>'+msg+'</p><small>'+T('길 8개마다 정상에 한 번 올라요.','Eight trails, then one summit.','每完成8条小径，攀登一次山顶。')+'</small>'+primary+(d.summits>=3?trim():'')+row(btn(T('지역 지도','Map','地图'),'ltRegion'+k),btn('홈','home'))+'</section>'
 }
 function map(k){
   if(k<0||k>Math.min(4,Math.floor(data().summits/3)))return;
   region=k;mode='ltMap';ui.dataset.mode=mode;
   const currentId=cleared();
   const groups=acts().map((a,j)=>{
     const leg=k*3+j;
     return '<div class="ltStrip"><b>'+a+' '+(data().summits>leg?'✓':'')+'</b><div>'+Array.from({length:8},(_,i)=>{
       const id=leg*8+i,best=data().best[id],locked=id>currentId||leg>data().summits;
       return '<button data-id="ltStage'+id+'" class="'+(best?'lit':locked?'':'gold')+'" '+(locked?'disabled':'')+'>'+(id+1)+(best?'<small>'+(data().medals?.[id]?'★ ':'')+best+'</small>':'')+'</button>'
     }).join('')+'</div></div>'
   }).join('');
   ui.innerHTML=panel(badges[k][0],T('아래 숫자는 최소 이동 기록이에요.','Small numbers show your best move counts.','小数字表示最佳步数。'),...groups,btn(title(),'lantern'))
 }
 function begin(id){
   const d=data();
   if(!Number.isInteger(id)||id<0||id>=120||id>cleared()||Math.floor(id/8)>d.summits)return;
   region=Math.floor(id/24);
   board=P.build(id,PassageSeeds[id]);
   if(d.active?.id!==id){
     if(d.active)(d.held??={})[d.active.id]=d.active;
     d.active=d.held?.[id]||{id,s:board.start,steps:0,undo:[]};
     if(d.held)delete d.held[id]
   }
   mode='ltBoard';ui.dataset.mode=mode;tip='';mark=-1;store();paint()
 }
 const arrows={'-9':'↑','1':'→','9':'↓','-1':'←'};
 function paint(){
   const a=data().active,s=a.s,p=P.pos(s),lit=P.lights(s),wind=arrows[board.wind];
   const tide=P.high(s)?T('밀물','High','涨潮'):T('썰물','Low','低潮');
   const grid=Array.from(board.map,(tile,i)=>{
     const lamp='123'.includes(tile)&&!(lit&(1<<(Number(tile)-1)));
     const gate=tile==='D'&&!P.hasKey(s),key=tile==='K'&&!P.hasKey(s);
     const type=i===board.exit?'finish':tile==='#'?'tree':lamp?'lamp':key?'key':gate?'gate':tile==='~'?(P.high(s)?'high':'low'):tile==='I'?'ice':tile==='O'?'cave':tile==='W'?'gust':'path';
     const icon={finish:'⚑',lamp:'',key:'⚷',gate:'▥',high:'≈',low:'﹏',ice:'❄',cave:'◉',gust:wind}[type]||'';
     const near=Math.abs(i%9-p%9)+Math.abs(Math.floor(i/9)-Math.floor(p/9))===1;
     return '<button class="'+type+(i===mark?' beacon':'')+(near?' near':'')+'" data-id="ltTile'+i+'" aria-label="'+(i+1)+' '+type+'" '+(tile==='#'?'disabled':'')+'>'+(i===p?'<canvas width="52" height="52"></canvas>':icon)+'</button>'
   }).join('');
   const hud=Array.from({length:3},(_,i)=>lit&(1<<i)?'◆':'◇').join(' ');
   const instructions=board.kinds.map(j=>rules()[j]).join('<br>');
   ui.innerHTML='<section class="ltBoard lt'+region+'"><div class="ltGrid">'+grid+'</div><div class="ltInfo"><strong>'+badges[region][0]+' · '+(a.id+1)+'/120</strong><div class="ltScore">'+hud+'　'+a.steps+(P.hasKey(s)?'　⚷':'')+(board.tide?'　'+tide:'')+'</div><p>'+T('등불 3개를 모아 깃발로','Light three lamps, then reach the flag','收集三盏灯后抵达旗帜')+'</p><small>'+instructions+'</small><div role="status">'+(tip||T('옆 칸 탭 · 밀기 · 방향키','Tap · Swipe · Arrows','点击 · 滑动 · 方向键'))+'</div>'+row(btn('↶','ltUndo'),btn(T('힌트','Hint','提示'),'ltHint'),board.tide?btn(T('대기','Wait','等待'),'ltWait'):'')+row(btn(T('처음부터','Reset','重置'),'ltReset'),btn(T('지도','Map','地图'),'ltRegion'+region))+'</div></section>';
   const sprite=ui.querySelector('canvas');
   TrailSquirrel.draw(sprite.getContext('2d'),32,48,31,'idle',now,null,{})
 }
 function move(d){
   const a=data().active,s=P.step(board,a.s,d);
   mark=-1;tip='';
   if(s===null){tip=T('길이 막혔어요','Blocked','无法通行');paint();return}
   a.undo.push(a.s);if(a.undo.length>100)a.undo.shift();
   if(P.lights(s)!==P.lights(a.s)){ping(84);ping(91,.2,.04,.08)}
   a.s=s;a.steps++;
   if(P.won(board,s)){clearBoard(a);return}
   if(P.pos(s)===board.exit)tip=T('남은 등불을 찾아요','Find the remaining lamps','寻找剩下的灯');
   store();paint()
 }
 function clearBoard(a){
   const d=data(),best=d.best[a.id],fresh=!best;
   d.best[a.id]=Math.min(best||Infinity,a.steps);
   const par=P.solve(board).length;
   if(a.steps===par)(d.medals??={})[a.id]=true;
   if(fresh)save.nuts+=2;
   Metrics.log('lantern_clear',{board:a.id+1,steps:a.steps,best:par,again:!fresh});
   delete d.active;store();ping(88);ping(95,.3,.05,.13);
   mode='ltClear';ui.dataset.mode=mode;
   const next=a.id+1;
   ui.innerHTML=panel(a.steps===par?'★ ★ ★':'◆ ◆ ◆',badges[region][0]+' · '+next+'/120<br>'+T('이동','Moves','步数')+' '+a.steps+' · '+T('최고','Best','最佳')+' '+d.best[a.id]+'<small>'+T('최단 경로','Shortest path','最短路径')+' '+par+'</small>'+(fresh?'<small>'+T('도토리 +2','Acorns +2','橡果 +2')+'</small>':''),
     next%8?btn(T('다음 길','Next trail','下一关'),'ltStage'+next,true):btn(title(),'lantern',true),btn(T('지도','Map','地图'),'ltRegion'+region))
 }
 function act(id){
   if(id==='lantern'){open();return}
   if(id==='ltDecor'){data().decor=data().decor===false;store();hub();return}
   if(id==='ltGo'){begin(current());return}
   if(id.startsWith('ltRegion')){map(Number(id.slice(8)));return}
   if(id.startsWith('ltStage')){begin(Number(id.slice(7)));return}
   if(id==='ltClimb'&&!save.trip&&!completed()&&cleared()===(data().summits+1)*8){
     const leg=data().summits,k=Math.floor(leg/3);
     start(false,false,k===1,k===2,k===3,k===4,false,leg);return
   }
   if(id==='ltFestival'&&completed()){
     mode='ltEnd';ui.dataset.mode=mode;
     ui.innerHTML=panel('✦ '+T('등불 축제','Festival of lights','灯火节'),T('120개의 길과 15개의 정상을 밝혔어요.\n오늘 밤은 누구도 숲에서 길을 잃지 않아요.','120 trails and 15 summits glow. Tonight everyone finds their way home.','120条小径与15座山顶亮起。今夜大家都能找到回家的路。'),btn(title(),'lantern'),btn('홈','home',true));return
   }
   if(mode!=='ltBoard')return;
   const a=data().active;
   if(id.startsWith('ltTile')){
     const i=Number(id.slice(6)),diff=i-P.pos(a.s);
     if(P.delta.includes(diff)&&Math.abs(i%9-P.pos(a.s)%9)<=1)move(diff);
     return
   }
   if(id==='ltWait'&&board.tide){move(0);return}
   tip='';mark=-1;
   if(id==='ltHint'){
     const path=P.solve(board,a.s);
     if(!path)tip=T('되돌리거나 다시 시작하세요','Undo or reset','请撤销或重置');
     else {mark=P.pos(a.s)+path[0];tip=arrows[path[0]]||T('한 번 대기','Wait once','等待一次')}
   }
   if(id==='ltUndo'&&a.undo.length){a.s=a.undo.pop();a.steps--}
   if(id==='ltReset'){a.s=board.start;a.steps=0;a.undo=[]}
   store();paint()
 }
 // Keep pointer capture on the original cell for taps. Consume the synthetic
 // click after a swipe so one gesture never advances two squares.
 let drag=null,swipeEnd=-Infinity;
 addEventListener('pointerdown',e=>{
   if(mode!=='ltBoard'||!e.isPrimary||!e.target.closest('.ltGrid'))return;
   drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 });
 addEventListener('pointercancel',()=>{drag=null});
 addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag=null;
   if(mode!=='ltBoard'||Math.max(Math.abs(dx),Math.abs(dy))<22)return;
   swipeEnd=performance.now();unlock();
   move(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):9*Math.sign(dy))
 });
 addEventListener('click',e=>{
   if(e.detail&&performance.now()-swipeEnd<150&&e.target.closest('.ltGrid')){
     e.preventDefault();e.stopPropagation()
   }
 },true);
 function back(){
   if(mode==='lantern')screens('home');
   else if(mode==='ltBoard'||mode==='ltClear')map(region);
   else open()
 }
 addEventListener('keydown',e=>{
   if(typeof mode==='undefined'||!['lantern','ltBoard','ltClear','ltMap','ltEnd'].includes(mode))return;
   if(e.code==='Escape'){e.preventDefault();back();return}
   if(mode!=='ltBoard'||e.altKey||e.ctrlKey||e.metaKey)return;
   const d={ArrowUp:-9,ArrowRight:1,ArrowDown:9,ArrowLeft:-1}[e.code];
   if(d){e.preventDefault();move(d)}
   if(e.code==='Space'&&board.tide){e.preventDefault();move(0)}
 });
 function decorate(a,b,i){
   if(a.leg==null||i>=topStep(a)||i===12||i===24)return;
   if(a.leg%3===1&&i>3&&i%3===1&&!b.bridge&&!b.fork&&!b.lookout&&!lift(i-1)){
     b.amber=true;b.moving=true;b.crack=false
   }
   if(a.leg%3===2&&i%4===2)b.moon=true
 }
 function land(a,b,perfect){
   if(a.leg==null)return '';
   if(a.leg%3===0&&b.visited){a.hp++;return '♥ +1'}
   if(b.amber){a.score+=80}
   if(a.leg%3===1&&perfect&&a.combo%3===0){a.rope++;return T('노을 · 안전줄 +1','Sunset · Rope +1','晚霞 · 安全绳 +1')}
   if(b.moon&&perfect){
     a.moons=(a.moons||0)+1;a.score+=150;
     if(a.moons%3===0){a.anchor=a.i+4;return T('달빛 보호 4칸','Moon shield ×4','月光保护4步')}
     return '☽ '+a.moons%3+'/3'
   }
   return ''
 }
 function finish(a){
   if(a.leg==null||a.leg!==data().summits||cleared()!==8*(a.leg+1))return;
   data().summits++;a.reward+=20;
   a.mark='✦ '+title()+' '+data().summits+'/15 · +20<br>'+a.mark
 }
 function sky(a){
   if(a.leg==null)return;
   const phase=a.leg%3;
   const grad=c.createLinearGradient(0,0,0,H*.87);
   grad.addColorStop(0,['#ffb56966','#d9414996','#101142ec'][phase]);
   grad.addColorStop(1,['#ffdf5500','#ffbc4212','#15235e66'][phase]);
   c.fillStyle=grad;c.fillRect(-W/2,0,W,H);
   for(let j=0;j<14;j++){
     const x=(j*151%W)-W/2+9*Math.sin(now+j),y=H-((j*67+now*15)%H);
     box(x-3,y,7,9,'#e97847');box(x-2,y+1,5,5,'#ffef8a');box(x,y+9,1,4,'#ffdf84')
   }
 }
 function linkResult(a){return a.leg!=null?btn('✦ '+title()+' · '+data().summits+'/15','lantern',true):''}
 return {display,entry,hub,act,back,completed,descriptions,decorate,land,finish,sky,linkResult}
})();
