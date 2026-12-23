'use strict';
// State fits in an integer: position, collected lanterns, brass key and tide.
const Passage=(()=>{
 const size=9,delta=[-9,1,9,-1];
 const pos=s=>s&127,lights=s=>(s>>7)&7,hasKey=s=>!!(s&1024),high=s=>!!(s&2048);
 const won=(b,s)=>pos(s)===b.exit&&lights(s)===7;
 const adjacent=(p,d)=>p+d>=0&&p+d<81&&Math.abs((p+d)%9-p%9)<=1;
 function step(b,s,d){
   if(!d)return b.tide?s^2048:null;
   if(!delta.includes(d))return null;
   let p=pos(s);
   if(!adjacent(p,d))return null;
   const ok=q=>b.map[q]!=='#'&&(b.map[q]!=='D'||hasKey(s))&&(b.map[q]!=='~'||!high(s));
   p+=d;if(!ok(p))return null;
   while(b.map[p]==='I'&&adjacent(p,d)&&ok(p+d))p+=d;
   const tile=b.map[p];
   if(tile==='O')p=b.port[0]===p?b.port[1]:b.port[0];
   if(tile==='K')s|=1024;
   if(tile>='1'&&tile<='3')s|=128<<(Number(tile)-1);
   if(tile==='W'){
     const wind=b.wind;
     if(adjacent(p,wind)&&ok(p+wind)&&b.map[p+wind]==='.')p+=wind
   }
   return ((s&~127)|p)^(b.tide?2048:0)
 }
 // Breadth-first hints always start at the current state, including the tide.
 function solve(b,start=b.start){
   if(won(b,start))return [];
   const from=new Int16Array(4096).fill(-1),via=new Int8Array(4096),q=[start];
   from[start]=start;
   for(let i=0;i<q.length;i++)for(const d of b.tide?[...delta,0]:delta){
     let n=step(b,q[i],d);
     if(n===null||from[n]!==-1)continue;
     from[n]=q[i];via[n]=d;
     if(won(b,n)){
       const path=[];
       while(n!==start){path.push(via[n]);n=from[n]}
       return path.reverse()
     }
     q.push(n)
   }
   return null
 }
 function build(id,attempt){
   let seed=(id+1)*953231+attempt*701;
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const pick=a=>a[Math.floor(rnd()*a.length)];
   const map=Array(81).fill('#'),start=72,exit=8,stack=[start];
   map[start]='.';
   while(stack.length){
     const p=stack.at(-1);
     const ds=delta.filter(d=>adjacent(p,d)&&adjacent(p+d,d)&&map[p+2*d]==='#');
     if(!ds.length){stack.pop();continue}
     const d=pick(ds);
     map[p+d]=map[p+2*d]='.';stack.push(p+2*d)
   }
   const k=Math.floor(id/24),n=id%24;
   for(let j=0;j<10-(n%8);j++){
     const walls=map.flatMap((v,i)=>v==='#'&&(i%2===1)?[i]:[]);
     if(walls.length)map[pick(walls)]='.'
   }
   const free=()=>map.flatMap((v,i)=>v==='.'&&i!==start&&i!==exit?[i]:[]);
   function place(tile){const p=pick(free());map[p]=tile;return p}
   for(const t of '123')place(t);
   const port=[],wind=pick(delta);
   const kinds=[k];
   if(n>=4)kinds.push((k+1+n%4)%5);
   if(n>=16)kinds.push((k+1+(n+1)%4)%5);
   for(const kind of kinds){
     if(kind===0){place('K');place('D');place('D')}
     if(kind===1)for(let i=0;i<9;i++)place('I');
     if(kind===2)for(let i=0;i<7;i++)place('~');
     if(kind===3)port.push(place('O'),place('O'));
     if(kind===4)for(let i=0;i<9;i++)place('W')
   }
   return {id,map:map.join(''),start,exit,wind,port,tide:kinds.includes(2),kinds}
 }
 function select(id){
   const min=20+Math.floor(id%24/8)*6+id%4*2;
   for(let n=0;n<2000;n++){
     const b=build(id,n),path=solve(b);
     if(!path||path.length<min||path.length>min+12)continue;
     let s=b.start,seen=false;
     for(const d of path){
       const tile=b.map[pos(s)+d],next=step(b,s,d);
       if(tile==='D'&&b.kinds[0]===0||
          tile==='I'&&b.kinds[0]===1&&pos(next)!==pos(s)+d||
          tile==='~'&&b.kinds[0]===2||tile==='O'&&b.kinds[0]===3||
          tile==='W'&&b.kinds[0]===4&&pos(next)!==pos(s)+d)seen=true;
       s=next
     }
     if(seen)return n
   }
   throw Error('No valid passage '+id)
 }
 return {step,solve,won,build,select,pos,lights,hasKey,high,delta}
})();
