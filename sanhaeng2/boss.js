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
   const classes=[b.help&&hint()===i?'gold':'',bad?'bad':'',b.first===i?'picked':'',b.k===3&&b.tiles[i]?'on':'',fixed?'middle':''].join(' ');
   const label=used?'✓':b.k===1?wind[i===4?b.tiles[b.step]:i]:b.k===3?(b.tiles[i]?'✦':'○'):b.k===4&&!fixed&&!bad&&b.first!==i?'?':b.tiles[i];
   return '<button data-id="boss-'+i+'" class="'+classes+'" '+(fixed||used?'disabled':'')+'>'+label+'</button>'
 }
 function show(){
   if(!run.boss){
     run.boss={k:course(run),round:0,miss:0,help:false,assisted:false};
     prepare(run.boss)
   }
   const b=run.boss,[title,id,story,color]=lore[b.k];
   checkpoint('boss');
   const previous=ui.querySelector('.summit')?.scrollTop||0;
   ui.innerHTML='<div class="panel summit" style="--tone:'+color+'"><section><small>정상 수호전　'+(b.round+1)+' / 3 · '+(b.assisted?'보너스 +8':'힌트 사용 시 보너스 절반')+'</small><h2>'+title+'</h2><div class="guardian"><canvas width="86" height="54"></canvas></div><p>'+story+'</p><strong aria-live="polite">'+prompt(b)+'</strong></section><div class="summitGrid">'+cells.map(i=>tile(b,i)).join('')+'</div><footer>'+btn(b.help?'힌트 끄기':'힌트','boss-help')+btn('다시','boss-reset')+btn('저장 후 홈','boss-home')+'</footer></div>';
   ui.firstChild.scrollTop=previous;
   const g=ui.querySelector('canvas').getContext('2d');
   g.imageSmoothingEnabled=false;
   for(let i=0;i<24;i++){
     const a=i*Math.PI/12;
     g.fillStyle=i%2?color:'#fff1ae';
     g.fillRect(Math.round(42+36*Math.cos(a)),Math.round(26+24*Math.sin(a)),2,2)
   }
   drawFriend(g,id,43,27,50,b.step*.17,1)
 }
 function act(id){
   if(mode!=='boss'||!id.startsWith('boss-'))return false;
   const b=run.boss;
   if(id==='boss-home'){checkpoint('boss');screens('home');return true}
   if(id==='boss-help'){b.help=!b.help;b.assisted=true;show();return true}
   if(id==='boss-reset'){prepare(b);show();return true}
   if(!/^boss-[0-8]$/.test(id))return true;
   const i=Number(id.at(-1));
   if(b.used.includes(i)||i===4&&[1,2,4].includes(b.k))return true;
   b.wrong=[];b.taps++;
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
       run.nuts+=b.assisted?8:16;run.score+=b.assisted?500:1000;
       finish(true);return true
     }
     prepare(b)
   }
   show();return true
 }
 addEventListener('keydown',e=>{
   if(typeof mode==='undefined'||mode!=='boss'||e.repeat)return;
   const k='789456123'.indexOf(e.key);
   if(k>=0||e.key==='Escape'){e.preventDefault();act(k<0?'boss-home':'boss-'+k)}
 });
 return {act,show,hint}
})();
