'use strict';
// Non-puzzle traverse. Only stable landings go into save data.
const RangeEngine=(()=>{
 const length=96,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const patterns=[
  [-104,-52,38,95,61,-25,-102,5],
  [-98,32,105,-15,-83,21,70,-43],
  [-96,98,-86,64,-100,56,-75,106],
  [45,108,25,-70,-108,-41,31,99],
  [-103,0,106,-65,61,104,0,-90]
 ];
 function course(k,r){
   let seed=1234567+8753*k+23453*r;
   const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   return Array.from({length:length+1},(_,i)=>{
     const part=Math.floor((i-1)/12),phase=(part+r)%8,rest=i%12===0;
     const p=patterns[k],dir=(r+Math.floor(i/24))%2?1:-1;
     const x=rest?0:Math.round(dir*(p[(i+r*3+Math.floor(i/10))%8]*.89+(rand()-.5)*34));
     const hard=clamp((i/length+r/9)/2,0,1);
     const width=rest?118:Math.round(100-30*hard+(rand()-.5)*14);
     const gust=!rest&&(phase===3||phase===6||r===1||r===5||r===9)&&i%3!==1;
     const danger=!rest&&i>3&&(i+phase)%(r<3?5:4)===0;
     const bonus=!rest&&(r===4?i%2===0:i%4===2);
     const friend=i%24===11||(r===2&&i%12===5);
     const span=(.94+rand()*.65-.16*hard+(rest?.15:0))*(r===7&&i%2?.84:1);
     return {i,x,width,span,dir:x>0?1:-1,gust,danger,rest,bonus,friend,phase,
       spring:!rest&&(i%12===8||r===6&&i%12===4),shard:rand()>.5?1:-1}
   })
 }
 function fresh(k,r){
   return {k,r,i:0,score:0,miss:0,streak:0,best:0,stars:0,friends:0,falls:0,ropes:2,assist:0,time:0}
 }
 function create(a){
   const levels=course(a.k,a.r),k=a.k;
   let caught=false,time=0,state='ready',flight=0,from=0,end=0,landing=0,held=false,reason='',speed=1;
   const next=()=>levels[a.i+1],wear=id=>a.outfit?.includes(id);
   function radius(){
     return next().width/2+(a.tools?.boots||0)+(wear('hood')?4:0)+Math.min(18,a.assist*6)+(a.perk===1?6:0)
   }
   function meter(){
     const b=next(),u=time*speed/b.span;
     const z=u*Math.PI/2;
     const wave=k===0?-Math.cos(z):k===1?-Math.cos(z)*.90:
         k===2?Math.sin(-1.35*Math.cos(z)):k===3?clamp(u-1,-1,1):-Math.cos(z);
     const wind=b.gust?(wear('wind')?.5:1)*Math.sin(4*z+b.i)*(a.r===5?19:12):0;
     const raw=(wave*(k===3?119:101)+wind)*b.dir;
     const offset=k===1?raw:clamp(b.x+raw,-170,170)-b.x;
     const path=k===1?b.x:b.x+offset;
     const goal=k===1?clamp(b.x-offset*.69,-145,145):b.x;
     const rock=k===2&&b.danger&&u%2<.83;
     const ok=Math.abs(path-goal)<=radius()&&!rock;
     return {path,goal,ok,rock,offset,u}
   }
   function reset(){
     caught=false;time=flight=0;held=false;from=end=landing=levels[a.i].x;
     state=a.i===length?'done':'ready';
     speed=(a.perk===2?.85:1)*(a.assist>=2?.85:1)
   }
   function catchRing(){
     if(state!=='flight'||!next().spring||caught||reason)return false;
     const u=flight/duration();
     if(wear('bell')?(u<.12||u>.94):(u<.25||u>.8))return false;
     caught=true;return true
   }
   function down(){
     if(state==='done'||state==='flight'||state==='fall'||held)return;
     if(k===4&&state==='boost'){commit();return}
     if(state!=='ready')return;
     if(k===2||k===3){state='hold';held=true;time=0}
     else if(k===4){state='boost';time=0}
     else commit()
   }
   function up(){
     held=false;if(state==='hold')commit()
   }
   function commit(){
     const m=meter();end=m.path;landing=m.goal;state='flight';flight=0;held=false;
     reason=m.rock?'rock':m.ok?'':'miss'
   }
   function tick(dt){
     if(state==='done')return;
     a.time+=dt;
     if(state==='fall'){
       flight+=dt;if(flight>=.47){reset();return 'retry'}return
     }
     if(state==='flight'){
       flight+=dt;
       if(flight<duration())return;
       if(reason)return fail(reason);
       const b=next(),error=Math.abs(end-landing),precise=error<=15+(wear('cap')?3:0);
       const star=b.bonus&&Math.abs(end-landing-b.shard*(b.width/2-11))<14+(wear('star')?7:0);
       const pet=b.friend&&(precise||wear('moss')&&error<=24+(wear('cap')?3:0));
       a.i++;a.assist=0;a.streak=precise?a.streak+1:0;a.best=Math.max(a.best,a.streak);
       if(star)a.stars++;if(pet)a.friends++;
       a.score+=100+(precise?50:0)+(star?200:0)+(pet?350:0)+(b.spring?80:0);
       if(caught){
         a.rings=(a.rings||0)+1;a.score+=300;
         if(a.rings%3===0)a.ropes=Math.min(5,a.ropes+1)
       }
       if(a.perk===3)a.score+=25;
       if(wear('hawk')&&precise)a.score+=35;
       if(wear('crown')&&star)a.score+=150;
       if(wear('maple')&&caught)a.score+=200;
       if(wear('comet'))a.score+=30;
       if(wear('aurora')&&a.streak&&a.streak%4===0)a.ropes=Math.min(5,a.ropes+1);
       if(a.streak&&a.streak%6===0)a.ropes=Math.min(5,a.ropes+1);
       const ring=caught;reset();
       return state==='done'?'summit':b.rest?(a.i%24===0?'camp':'pass'):ring?'ring':pet?'friend':star?'star':precise?'perfect':'land'
     }
     if(state==='ready'&&k>=2)return;
     time+=dt;
     const u=time*speed/next().span;
     if(k===0&&next().danger&&u>2.65+(wear('snow')?1*speed/next().span:0)&&a.assist<2)return fail('slide');
     if((k===3||k===4)&&u>1.95)return fail('late')
   }
   function fail(why){
     reason=why;flight=0;held=false;state='fall';a.miss++;a.streak=0;a.assist++;
     if(a.ropes)a.ropes--;else{a.falls++;a.score=Math.max(0,a.score-80)}
     return why
   }
   function duration(){return k===3?.42:k===4?.48:next()?.spring?.49:.68}
   reset();
   return {a,levels,next,reset,tick,meter,down,up,radius,duration,
    catchRing,get caught(){return caught},get state(){return state},get t(){return time},get f(){return flight},
    get from(){return from},get end(){return end},get landing(){return landing}}
 }
 return {course,create,fresh,length}
})();
