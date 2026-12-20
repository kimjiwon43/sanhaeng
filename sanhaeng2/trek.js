'use strict';
const Trek=(()=>{
 let source='routes';
 const pets={
  hare:['산토끼','징검돌','가로세로 한 칸 또는 두 칸 뛰기','8구간 통과'],
  tit:['박새','솔바람','대각선 한 칸 또는 위아래 한 칸','솔숲길 완등'],
  fox:['붉은여우','솔방울 길','가로세로 한 칸 걷기','화강암길 완등'],
  deer:['제주 노루','오름 산책','가로세로 한 칸 또는 대각선 두 칸','한라산 완등'],
  bear:['반달가슴곰','꿀샘','대각선 한 칸 또는 좌우 한 칸','지리산 완등'],
  owl:['수리부엉이','달빛 숲','한 방향 두 칸 뒤 옆으로 한 칸 (L자)','월출산 완등']
 };
 let game;
 const cells=Array.from({length:16},(_,i)=>i);
 function reach(k,a,b){
   const x=Math.abs(a%4-b%4),y=Math.abs((a>>2)-(b>>2));
   switch(k){
    case 'hare':return x+y===1||x+y===2&&! (x*y);
    case 'tit':return y===1&&x<=1;
    case 'fox':return x+y===1;
    case 'deer':return x+y===1||x===2&&y===2;
    case 'bear':return x===1&&y<=1;
    case 'owl':return x*y===2
   }
 }
 // Generate backwards distances so every offered map has a legal solution.
 function board(k,round){
   for(let n=0;n<80;n++){
     const goal=Math.floor(Math.random()*16),walls=cells.filter(i=>n<65&&i!==goal&&Math.random()<.17+.04*round);
     const dist=[],queue=[goal];dist[goal]=0;
     for(const a of queue)for(const b of cells){
       if(dist[b]!=null||walls.includes(b)||!reach(k,a,b))continue;
       dist[b]=dist[a]+1;queue.push(b)
     }
     const start=queue.at(-1),steps=dist[start];
     if(steps>=Math.min(3+round,4)||n>=65)return {k,round,walls,goal,start,pos:start,limit:steps+(round===0?1:0),used:0}
   }
 }
 const portrait=k=>'<canvas width="48" height="48" data-guide="'+k+'"></canvas>';
 function view(body){
   ui.innerHTML='<div class="panel trek">'+body+'</div>';
   ui.querySelectorAll('[data-guide]').forEach(el=>drawFriend(el.getContext('2d'),el.dataset.guide,24,24,48))
 }
 function show(){
   game=null;
   view('<h2>동료 탐험</h2><small>세 길을 지나 별을 찾아요 · 친밀도 +1</small><div class="trekMenu">'+Object.entries(pets).map(([k,p])=>
    '<button data-id="trek-'+k+'" '+(save.bonds[k]?'':'disabled')+'>'+portrait(k)+p[0]+'<small>'+(save.bonds[k]?p[1]+' · '+(save.treks?.[k]||0)+'회':p[3])+'</small></button>').join('')+'</div>'+btn('돌아가기','trek-back'))
 }
 function draw(){
   const {k,round,pos,goal,walls,used,limit}=game;
   const p=pets[k],left=limit-used;
   view('<section><h2>'+p[1]+'　'+(round+1)+'/3</h2><b>'+(left?'남은 이동 '+left+'회':'이동 소진 · 다시 도전!')+'</b><small>'+p[2]+'<br>민트 칸을 눌러 ★까지 이동</small></section>'+
    '<div class="trekGrid">'+cells.map(i=>{
     const ok=left&&reach(k,pos,i)&&!walls.includes(i);
     return '<button aria-label="'+(Math.floor(i/4)+1)+'행 '+(i%4+1)+'열'+(i===goal?' 별':'')+'" data-id="step-'+i+'" '+(ok?'':'disabled')+'>'+(i===pos?portrait(k):i===goal?'<strong class=treasure>★</strong>':walls.includes(i)?'<i class=crag></i>':ok?'◆':'·')+'</button>'
    }).join('')+'</div><footer><button class="trekReset" data-id="trek-reset">이 길 다시</button>'+btn('목록','trek-list')+'</footer>')
 }
 function complete(k){
   game=null;
   save.treks??={};
   const count=save.treks[k]=(save.treks[k]||0)+1;
   const gain=save.bonds[k]<12,bonus=count===1?12:4;
   if(gain)save.bonds[k]++;
   save.nuts+=bonus;
   store();ping(91);
   view('<h2>별 세 개를 찾았어요!</h2>'+portrait(k)+'<p>'+pets[k][0]+' 탐험 '+count+'회<br>도토리 +'+bonus+' · 친밀도 '+(gain?'+1':'최대')+'</p>'+btn('새 길 탐험','trek-'+k,true)+btn('동료 목록','trek-list'))
 }
 function act(id){
   if(mode!=='trek')return false;
   if(id==='trek-back'){game=null;screens(source)}
   else if(id==='trek-list')show();
   else if(id==='trek-reset'&&game){game.pos=game.start;game.used=0;draw()}
   else if(id.startsWith('trek-')){
     const k=id.slice(5);
     if(Object.hasOwn(pets,k)&&save.bonds[k]){game=board(k,0);draw()}
   }else if(game&&id.startsWith('step-')){
     const i=Number(id.slice(5)),{pos,k,walls,goal,round,used,limit}=game;
     if(!cells.includes(i)||used>=limit||walls.includes(i)||!reach(k,pos,i))return true;
     game.pos=i;game.used++;
     if(i===goal){
       if(round===2){complete(k);return true}
       game=board(k,round+1);ping(86)
     }
     draw()
   }
   return true
 }
 return {show,act,origin:m=>{source=m==='pets'?'pets':'routes'}}
})();
