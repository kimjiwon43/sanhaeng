'use strict';
const Atlas=(()=>{
 const help=[
 ['●로 ◆를 밀어 ◎에 놓아요. 상하좌우 한 칸씩 이동해요.','Tap adjacent squares to push ◆ onto ◎ with ●.','点击上下左右相邻格，用●将◆推到◎。'],
 ['● 옆 칸을 누르면 벽까지 미끄러져요. ◎에 멈추세요.','Tap beside ● to slide until blocked. Stop on ◎.','点击●旁边的格子，滑到障碍前。停在◎上。'],
 ['수로를 돌려 첫 칸에서 모든 칸으로 물을 보내세요.','Rotate pipes to bring water from the top left to every tile.','点击旋转水管，让水从左上角流到每一格。'],
 ['●에서 시작해 모든 꽃을 한 번씩 밟아요. 대각선은 안 돼요.','Visit each flower once from ●. No diagonal steps.','从●出发，上下左右走过每朵花各一次。'],
 ['누른 칸과 대각선 이웃이 바뀌어요. 모든 달을 켜세요.','Flip a tile and its diagonal neighbors. Light all moons.','点击翻转该格和斜角相邻格，点亮所有月亮。']
 ];
 const dirs=s=>[-s,1,s,-1];
 const adj=(s,i)=>dirs(s).map(d=>i+d).filter(j=>j>=0&&j<s*s&&Math.abs(j%s-i%s)<=1);
 const turn=v=>(v*2&15)|(v>>3);
 function water({size:s,c}){
   const wet=new Set([0]),ds=dirs(s);
   for(const i of wet)for(const j of adj(s,i)){
     if(c[i]&(1<<ds.indexOf(j-i))&&c[j]&(1<<ds.indexOf(i-j)))wet.add(j)
   }
   return wet
 }
 function flip({c,size:s},i){
   c[i]^=1;
   for(const x of [-1,1])for(const y of [-s,s]){
     const j=i+x+y;if(j>=0&&j<c.length&&Math.abs(i%s-j%s)===1)c[j]^=1
   }
 }
 function step({size:s,c,k,p,r},i){
   if(!adj(s,p).includes(i)||!c[i])return;
   const d=i-p;
   if(k===0&&i===r){
     if(!adj(s,i).includes(i+d)||!c[i+d])return;
     r+=d
   }
   if(k===1)while(adj(s,i).includes(i+d)&&c[i+d])i+=d;
   return {p:i,r}
 }
 function move(b,i){
   if(b.done||!Number.isInteger(i)||i<0||i>=b.c.length)return false;
   if(b.k===4){flip(b,i);b.done=b.c.every(Boolean)}
   else if(b.k===2){
     if(b.c[i]===15)return false;
     b.c[i]=turn(b.c[i]);b.done=water(b).size===b.c.length
   }else{
     const next=step(b,i);if(!next)return false;
     if(b.k===3)b.c[b.p]=0;
     Object.assign(b,next);
     b.done=b.k===3?b.c.filter(Boolean).length===1:(b.k?b.p:b.r)===b.g
   }
   return true
 }
 function tiles(b){
   const wet=b.k===2&&water(b);
   return b.c.map((v,i)=>{
     const tile=(text,kind)=>({text,kind});
     if(b.k===4)return tile(v?'●':'○',v?'lit':'floor');
     if(b.k===2)return tile(' ╵╶└╷│┌├╴┘─┴┐┤┬┼'[v],i===0?'player':wet.has(i)?'lit':'floor');
     if(!v)return tile('','wall');
     if(i===b.p)return tile(i===b.g?'◉':'●','player');
     if(i===b.r)return tile('◆','item');
     if(i===b.g)return tile('◎','goal');
     return b.k===3?tile('✿','item'):tile('·','floor')
   })
 }
 // Build with a witness path, then discard the path before saving the board.
 function build(k,n){
   let seed=(k+1)*7919+(n+1)*65537;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const pick=a=>a[Math.floor(rand()*a.length)];
   const s=5+(n>=6)+(n>=13),all=Array.from({length:s*s},(_,i)=>i);
   const b={size:s,k,n,c:all.map(()=>1),done:false};
   let path=[];
   if(k===4){
     const pool=all.slice();
     for(let i=0;i<3+Math.floor(n*.75);i++){
       const j=pool.splice(Math.floor(rand()*pool.length),1)[0];
       flip(b,j);path.push(j)
     }
   }else if(k===2){
     const ds=dirs(s),tree=[0];b.c.fill(0);
     while(tree.length<all.length){
       const i=pick(tree),j=pick(adj(s,i).filter(x=>!tree.includes(x)));
       if(j===undefined)continue;
       tree.push(j);b.c[i]|=1<<ds.indexOf(j-i);b.c[j]|=1<<ds.indexOf(i-j)
     }
     for(const i of all)if(rand()<.35+n*.035&&b.c[i]!==15){
       const orig=b.c[i];
       for(let a=1+Math.floor(rand()*3);a--;)b.c[i]=turn(b.c[i]);
       for(let v=b.c[i];v!==orig;v=turn(v))path.push(i)
     }
   }else if(k===3){
     const len=12+Math.floor(n*1.65);
     while(path.length<len){
       path=[pick(all)];
       while(path.length<len){
         const j=pick(adj(s,path.at(-1)).filter(x=>!path.includes(x)));
         if(j===undefined)break;
         path.push(j)
       }
     }
     b.c=all.map(i=>Number(path.includes(i)));b.p=path.shift()
   }else{
     // Breadth-first search gives a lower bound on necessary moves.
     const target=k?3+Math.floor(n*.55):5+n;
     for(let attempt=0;attempt<500&&path.length<target;attempt++){
       const c=all.map(()=>Number(rand()>(k?.27:.18)));
       const p=pick(all);c[p]=1;
       const r=k?null:pick(all.filter(j=>c[j]&&j!==p));
       if(!k&&r===undefined)continue;
       const queue=[{p,r,steps:[]}],seen=new Set([p+':'+r]),goals=new Set([k?p:r]);
       for(const a of queue){
         for(const i of adj(s,a.p)){
           const z=step({size:s,c,k,p:a.p,r:a.r},i);
           if(!z)continue;
           const id=z.p+':'+z.r;if(seen.has(id))continue;
           seen.add(id);const steps=a.steps.concat(i);queue.push({...z,steps});
           const g=k?z.p:z.r;
           if(goals.has(g))continue;
           goals.add(g);
           if(g!==p&&steps.length>path.length){path=steps;Object.assign(b,{p,r,g,c})}
         }
         if(path.length>=target)break
       }
     }
   }
   return {b,path}
 }
 function verify(){
   const cases=[],seen=new Set();
   for(let k=0;k<5;k++)for(let n=0;n<20;n++){
     const {b,path}=build(k,n),id=JSON.stringify({...b,n:0});
     if(seen.has(id)||!path.length||b.c.every(Boolean)&&k===4||k===2&&water(b).size===b.c.length)throw Error(id);
     seen.add(id);
     let steps=0;
     for(const i of path){
       if(!move(b,i))throw Error(id);
       steps++;if(b.done)break
     }
     if(!b.done)throw Error(id);
     cases.push(steps)
   }
   return cases
 }
 return {make:(k,n)=>build(k,n).b,move,tiles,rules:k=>help[k],verify}
})();
