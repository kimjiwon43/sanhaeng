'use strict';
// Every puzzle is turn based. Only the board is persisted, never a pending animation.
const Boss=(()=>{
 const lore=[
 ['성문의 파수꾼','fox','성벽에 새겨진 숫자를 순서대로 눌러요.','#ff9c50'],
 ['빙하의 날개','tit','바람 화살표와 반대로 날아 눈보라를 벗어나요.','#90ecff'],
 ['백록의 샘','deer','두 수를 더해 샘을 채워요. 가운데는 물의 양이에요.','#ffdb61'],
 ['숲의 수호자','bear','누른 등과 상하좌우가 뒤집혀요. 모두 켜세요.','#89fea1'],
 ['달의 연주자','owl','같은 음표 짝을 찾으세요. 가운데 달은 쉬어요.','#efacff']
 ];
 const cells=[0,1,2,3,4,5,6,7,8],sides=cells.filter(i=>i!==4);
 const glyph=['★','♥','◆','♬'],wind=['↖','↑','↗','←','','→','↙','↓','↘'];
 function shuffle(items){
   const a=items.slice();
   for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
   return a
 }
 function flip(board,i){
   for(const j of cells)if(Math.abs(j%3-i%3)+Math.abs(Math.floor(j/3)-Math.floor(i/3))<2)board[j]^=1
 }
 function prepare(b){
   const r=b.round;
   Object.assign(b,{used:[],first:null,wrong:[],step:0,taps:0});
   switch(b.k){
     case 0:b.tiles=shuffle(cells.map(i=>r===1?9-i:r===2?2*i+1:i+1));break;
     case 1:b.tiles=shuffle(sides).slice(0,4+r);break;
     case 2:case 4:{
       b.total=10+2*r;
       const numbers=shuffle([1,2,3,4,5,6].filter(i=>i<b.total/2)).slice(0,4);
       b.tiles=b.k===2?shuffle(numbers.concat(numbers.map(v=>b.total-v))):shuffle(glyph.concat(glyph));
       b.tiles.splice(4,0,b.k===2?b.total:'☾');break
     }
     case 3:
       b.tiles=cells.map(()=>1);b.solution=shuffle(cells).slice(0,2+r);
       b.solution.forEach(i=>flip(b.tiles,i));break
   }
 }
 const next=b=>b.round===1?9-b.step:b.round===2?2*b.step+1:b.step+1;
 function hint(){
   const b=run.boss;
   if(b.k===0)return b.tiles.indexOf(next(b));
   if(b.k===1)return 8-b.tiles[b.step];
   if(b.k===3)return b.solution[0];
   return sides.find(i=>!b.used.includes(i)&&i!==b.first&&(b.first===null||pair(b,b.first,i)))
 }
 const pair=(b,x,y)=>b.k===2?b.tiles[x]+b.tiles[y]===b.total:b.tiles[x]===b.tiles[y];
 function prompt(b){
   if(b.wrong.length)return ['다음 숫자를 찾아요','반대 방향으로!','합이 달라요','', '다른 소리예요'][b.k];
   return ['다음 숫자　'+next(b),'바람　'+wind[b.tiles[b.step]]+'　·　'+b.step+'/'+b.tiles.length,
    '목표 '+b.total+'　·　'+(b.first===null?'두 칸 선택':b.tiles[b.first]+' + ?'),
    '켜진 등 '+b.tiles.filter(Boolean).length+'/9','찾은 짝 '+b.used.length/2+'/4'][b.k]
 }
 function tile(b,i){
   const fixed=i===4&&[1,2,4].includes(b.k),used=b.used.includes(i),bad=b.wrong.includes(i);
   const classes=[used?'completed':'',b.help&&hint()===i?'gold':'',bad?'bad':'',b.first===i?'picked':'',b.k===3&&b.tiles[i]?'on':'',fixed?'middle':''].join(' ');
   const label=used?'✓':b.k===1?wind[i===4?b.tiles[b.step]:i]:b.k===3?(b.tiles[i]?'✦':'○'):b.k===4&&!fixed&&!bad&&b.first!==i?'?':b.tiles[i];
   return '<button data-id="boss-'+i+'" class="'+classes+'" '+(fixed||used?'disabled':'')+'>'+label+'</button>'
 }
 // A compact ridge panorama behind the guardian. Draw only on a turn change.
 function panorama(g,b,tone){
   const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),w,h)};
   const night=b.k===4;
   const sky=g.createLinearGradient(0,0,0,54);
   sky.addColorStop(0,'#101836');sky.addColorStop(.8,tone);sky.addColorStop(1,'#142442');
   g.fillStyle=sky;g.fillRect(0,0,172,54);
   for(let j=0;j<28;j++)rect((j*97)%170,2+(j*7)%22,1,1,'#fffbd6');
   for(let i=-7;i<=7;i++){
     const d=Math.round(Math.sqrt(50-i*i));
     rect(132-d,14+i,d*2,1,'#fff2c7');
     if(night&&Math.abs(i+1)<7){
       const w=Math.round(Math.sqrt(39-(i+1)**2));
       rect(134-w,14+i,w*2,1,'#534579')
     }
   }
   for(let k=0;k<2;k++)for(let x=0;x<172;x+=2){
     const h=Math.round(19+8*k+Math.min(x,172-x)*.15+5*Math.sin(x*.15+k+b.k)+2*Math.cos(x*.32+k));
     rect(x,h,2,54-h,k?'#213858':'#445079');
     if(b.k===1)rect(x,h,2,k?1:2,'#c0e6ff')
   }
   for(let j=0;j<15;j++){
     const x=j*12,h=4+(j*13)%12;
     for(let k=0;k<h;k++){
       const w=Math.floor(k/4);
       rect(x-w,45-h+k,2*w+1,1,'#10263d')
     }
   }
   rect(0,45,172,9,'#0b1a30');rect(0,45,172,2,tone);
   for(let i=0;i<22;i++)rect(i*8,47,4,1+(i*3)%5,'#2e435a');
   for(let j=0;j<3;j++){
     const x=75+11*j;
     for(let i=-2;i<=2;i++)rect(x-2+Math.abs(i),50+i,5-2*Math.abs(i),1,j<=b.round?'#ffeb95':'#47567a')
   }
   for(let j=0;j<12;j++){
     const x=9+j*13,y=34-(j*11+b.taps*3)%19;
     rect(x-1,y,3,1,'#fff5b2');rect(x,y-1,1,3,'#fff5b2')
   }
 }
 function show(touched=-1,advanced=false){
   if(!run.boss){
     run.boss={k:course(run),round:0,miss:0,help:false,assisted:false};
     prepare(run.boss)
   }
   const b=run.boss,[title,id,story,color]=lore[b.k];
   if(!run.practice)checkpoint('boss');
   const previous=ui.querySelector('.summit')?.scrollTop||0;
   ui.innerHTML='<div class="panel summit" style="--tone:'+color+'"><section><small>정상 수호전　'+(b.round+1)+' / 3 · '+(run.practice?Relay.say('연습','Practice','练习')+' · '+(b.totalTaps||0):b.assisted?'보너스 +8':'힌트 사용 시 보너스 절반')+'</small><h2>'+title+'</h2><div class="guardian"><canvas width="172" height="54"></canvas></div><p>'+story+'</p><strong aria-live="polite">'+prompt(b)+'</strong></section><div class="summitGrid">'+cells.map(i=>tile(b,i)).join('')+'</div><footer>'+btn(b.help?'힌트 끄기':'힌트','boss-help')+btn('다시','boss-reset')+btn(run.practice?Relay.say('나가기','Exit','退出'):'저장 후 홈','boss-home')+'</footer>'+(run.practice?'':'<button class="skipBoss" data-id="boss-skip">'+Relay.say('도전 없이 바로 완등','Skip to the summit','跳过，直接登顶')+'</button>')+'</div>';
   ui.firstChild.scrollTop=previous;
   const g=ui.querySelector('canvas').getContext('2d');
   g.imageSmoothingEnabled=false;
   panorama(g,b,color);
   for(let i=0;i<24;i++){
     const a=i*Math.PI/12;
     g.fillStyle=i%2?color:'#fff1ae';
     g.fillRect(Math.round(85+31*Math.cos(a)),Math.round(22+20*Math.sin(a)),2,2)
   }
   drawFriend(g,id,86,22,46,b.step*.17,1);
   if(advanced)ui.firstChild.classList.add('advanced');
   else if(touched>=0){
     const nodes=ui.querySelectorAll('.summitGrid button');
     nodes[touched].classList.add('touched');
     if(b.k===3)for(const j of cells)if(Math.abs(j%3-touched%3)+Math.abs(Math.floor(j/3)-Math.floor(touched/3))===1)nodes[j].classList.add('ripple')
   }
 }
 function act(id){
   if(mode!=='boss'||!id.startsWith('boss-'))return false;
   const b=run.boss;
   if(id==='boss-home'&&run.practice){screens('records');return true}
   if(id==='boss-home'){checkpoint('boss');screens('home');return true}
   if(id==='boss-help'){b.help=!b.help;b.assisted=true;show();return true}
   if(id==='boss-skip'&&!run.practice){finish(true);return true}
   if(id==='boss-reset'){prepare(b);show();return true}
   if(!/^boss-[0-8]$/.test(id))return true;
   const i=Number(id.at(-1));
   if(b.used.includes(i)||i===4&&[1,2,4].includes(b.k))return true;
   b.wrong=[];b.taps++;b.totalTaps=(b.totalTaps||0)+1;
   let clear=false;
   if(b.k<2){
     if(i!==hint())b.wrong=[i];
     else{if(!b.k)b.used.push(i);clear=++b.step===b.tiles.length}
   }else if(b.k===3){
     flip(b.tiles,i);
     if(b.solution.includes(i))b.solution=b.solution.filter(v=>v!==i);else b.solution.push(i);
     clear=b.tiles.every(Boolean)
   }else if(b.first===null)b.first=i;
   else{
     if(i!==b.first){
       if(pair(b,b.first,i)){b.used.push(b.first,i);clear=b.used.length===8}
       else b.wrong=[b.first,i]
     }
     b.first=null
   }
   if(b.wrong.length){b.miss++;ping(49)}else ping(b.k===4?72+glyph.indexOf(b.tiles[i])*4:76+i);
   if(clear){
     ping(92,.5,.06,.13);
     if(++b.round===3){
       if(Relay.complete(b))return true;
       run.nuts+=b.assisted?8:16;run.score+=b.assisted?500:1000;
       finish(true);return true
     }
     prepare(b)
   }
   show(i,clear);return true
 }
 addEventListener('keydown',e=>{
   if(typeof mode==='undefined'||mode!=='boss'||e.repeat)return;
   const k='789456123'.indexOf(e.key);
   if(k>=0||e.key==='Escape'){e.preventDefault();act(k<0?'boss-home':'boss-'+k)}
 });
 return {act,show,hint}
})();
