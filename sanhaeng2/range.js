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
 // Edition 51: every range keeps its own move, and short stretches change how that move must be timed.
 // fast: tempo · float: the target drifts · veil: the target hides · chase: one pass only ·
 // slim: small ledge · gale: uneven wind
 const twists=['fast','float','veil','chase','slim','gale'];
 // Edition 53 adds: decoy: a false ledge comes first · feint: the motion stalls, then snaps · pulse: the ledge breathes.
 const hardTwists=[...twists,'decoy','feint','pulse'];
 const feel={width:[.84,.62,1.02,.68,.92],span:[.9,.66,1,.72,.93], // each move has its own natural speed
  fast:.78,slim:.76,drift:[20,32],gale:.1,tight:[.8,.89],pace:138,hit:20,once:1.62,wait:1.5,
  // Edition 53: daylight for every 24 steps, what precision and acorns add to it, and tighter ledges.
  sun:[.88,.012],pace53:[.75,.56,.88,.86,.92],glow:.2,acorn:2,dusk:14,narrow:.93,drop:2};
 // `live` marks trails begun from edition 52: tighter, with pinecones and acorns on the ledge itself.
 function season(levels,k,r,live,hard){
   const pool=hard?hardTwists:twists;
   let seed=99991+k*7919+r*104729;
   const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   let bag=[],last='';
   const draw=()=>{
     if(!bag.length)bag=pool.map(t=>[rand(),t]).sort((a,b)=>a[0]-b[0]).map(t=>t[1]);
     let t=bag.shift();if(t===last&&bag.length){bag.push(t);t=bag.shift()}
     return last=t
   };
   for(const b of levels){
     if(b.rest||!b.i)continue;
     // Glide trials reward passing the middle, so leave room beyond it.
     if(k===3)b.x=clamp(b.x,-104,104);
     // Trial forks need two readable edges, so they stay wide.
     b.width=b.fork?Math.max(86,b.width):Math.round(b.width*feel.width[k]*(.95-.012*r));b.span*=feel.span[k]*(.97-.011*r)
     if(b.i%24>12&&b.i%24<=18){b.width=Math.max(60,b.width);if(k===3)b.gust=false}
   }
   for(let zone=0;zone<4;zone++)for(const [from,to] of [[3,6],[7,10],[19,23]]){
     if(r===0&&zone===0&&from===3)continue;
     const last=hard&&zone===3&&from===19; // the final push: one pass each, all the way to the flag
     const one=last?'chase':draw();let two=hard?r>=2&&rand()<(r-1)/9?pool[Math.floor(rand()*pool.length)]:'':r>=5&&rand()<(r-4)/11?twists[Math.floor(rand()*6)]:'';
     if(['gale','feint'].includes(one)&&['gale','feint'].includes(two))two='';
     for(let j=from;j<=to;j++){
       const b=levels[zone*24+j];b.twist=one;b.leg=zone*24+from;
       if(two&&two!==one)b.extra=two;
       for(const t of [b.twist,b.extra]){
         if(t==='fast')b.span*=feel.fast;
         if(t==='slim')b.width=Math.max(40,Math.round(b.width*feel.slim));
         if(t==='float')b.x=clamp(b.x,-92,92)
       }
     }
   }
   if(live)for(const b of levels){
     if(b.rest||!b.i)continue;
     if(!b.fork&&!(b.i%24>12&&b.i%24<=18))b.width=Math.max(k===3?44:38,Math.round(b.width*(feel.tight[0]+.012*r)));b.span*=feel.tight[1]+.008*r;
     if(hard)b.width=Math.max(b.fork?86:b.i%24>12&&b.i%24<=18?60:k===3||!k?49:38,Math.round(b.width*feel.narrow));
     const roll=rand(),after=levels[b.i+1];
     if(r>0&&roll<.16+.035*r&&after?.twist!=='chase'&&after?.extra!=='chase'){b.cone=true;b.width=Math.max(74,b.width)}
     else if(roll>.84){b.nut=roll>.92?1:-1;b.width=Math.max(56,b.width)}
   }
   return levels
 }
 const has=(b,t)=>b?.twist===t||b?.extra===t;
 function course(k,r,modern=true,twisted=false,live=false,hard=false){
   let seed=1234567+8753*k+23453*r;
   const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   const levels=Array.from({length:length+1},(_,i)=>{
     const part=Math.floor((i-1)/12),phase=(part+r)%8,rest=i%12===0;
     const p=patterns[k],dir=(r+Math.floor(i/24))%2?1:-1;
     const x=rest?0:Math.round(dir*(p[(i+r*3+Math.floor(i/10))%8]*.89+(rand()-.5)*34));
     const hard=clamp((i/length+r/9)/2,0,1);
     const width=rest?118:Math.round(100-30*hard+(rand()-.5)*14);
     const gust=!rest&&(phase===3||phase===6||r===1||r===5||r===9)&&i%3!==1;
     const danger=!rest&&i>3&&(i+phase)%(r<3?5:4)===0;
     // Rotate the reward positions per twelve-step leg. Keep animals and
     // flight rings out of the star lanes so their aiming rules never clash.
     const spring=!rest&&(i%12===8||r===6&&i%12===4);
     const position=i%12;
     const rescue=modern?[11,9,3,7,1][(k+phase)%5]:11;
     const friend=!rest&&(position===rescue&&(i%24<12||r===2)||r===2&&position===5);
     const shift=modern?(k*3+r+part*5)%7:0;
     const lanes=[2,6,10,1,3,5,7,9,11].filter(n=>!modern||n!==rescue&&!(r===2&&n===5));
     const bonus=modern?!rest&&!spring&&!friend&&Array.from({length:r===4?5:3},(_,j)=>lanes[(shift+j)%lanes.length]).includes(position):
       !rest&&(r===4?i%2===0:i%4===2);
     const span=(.94+rand()*.65-.16*hard+(rest?.15:0))*(r===7&&i%2?.84:1);
     return {i,x,width,span,dir:x>0?1:-1,gust,danger,rest,bonus,friend,phase,
       fork:modern&&i%24===12,spring,shard:rand()>.5?1:-1}
   });
   return twisted?season(levels,k,r,live,hard):levels
 }
 function fresh(k,r){
   return {edition:53,hp:3,k,r,i:0,score:0,miss:0,streak:0,best:0,stars:0,friends:0,falls:0,ropes:r<3?2:1,assist:0,time:0}
 }
 function create(a,hooks={}){
   const gain=k=>a.perks?.[k]||0,most=()=>3+gain('hp');
   const modern=a.edition>=51,levels=course(a.k,a.r,a.edition>=45,modern,a.edition>=52,a.edition>=53),k=a.k,live=a.edition>=52,hard=a.edition>=53;
   // From trail 4 a fall no longer makes the next try much easier, and lines are scarcer.
   const cap=hard?3+(a.outfit?.some(id=>id==='aurora'||id==='pine')?1:0):5,spare=hard&&a.r>=3?1:2,mercy=hard?4:2,slowed=hard?(a.r<3?3:99):modern?3:2;
   if(modern)a.camped??=snap();
   let spark=false,pressing=false,caught=false,time=0,state='ready',flight=0,from=0,end=0,landing=0,held=false,reason='',speed=1,idle=0,off=0,rain=null,slid=false;
   function snap(){const {i,score,stars,friends,rings=0,seals=0}=a;return {i,score,stars,friends,rings,seals}}
   // Daylight for the current leg: enough for a steady hiker, not for waiting out every pass.
   function daylight(){
     let s=0;const from=Math.floor(a.i/24)*24;
     for(let j=from+1;j<=Math.min(length,from+24);j++)s+=levels[j].span+(k===3?.42:k===4?.48:.68)+.75;
     return s*(feel.sun[0]-feel.sun[1]*a.r+(a.r<2?.1:0))*feel.pace53[k]*(a.perk===3?1.25:1)*(1+gain('crack')/4)*(1+.08*Math.min(5,a.kind||0))
   }
   if(hard){a.dayMax??=daylight();a.sun??=a.dayMax}
   const next=()=>levels[a.i+1],wear=id=>a.outfit?.includes(id);
   const wild=()=>a.detour&&a.i<a.detour.end;
   const side=()=>((a.i+a.r)%2?1:-1);
   function radius(){
     const help=modern?Math.min(hard&&a.r>2?6:live?14:20,a.assist*(hard&&a.r>2?1.5:live?3:4)):Math.min(18,a.assist*6);
     return (next().width/2+(a.tools?.boots||0)+gain('land')+(wear('hood')?4:0)+help+(a.perk===1?6:0)+(hard?Math.min(12,(a.kind||0)*3):0))*swell()
   }
   // A breathing ledge is widest exactly in the middle of a pass.
   const swell=()=>state!=='flight'&&next()&&has(next(),'pulse')?.68+.32*Math.cos(4*Math.PI*time*speed/next().span):1;
   // Stalls short of the ledge, then hurries through.
   function feint(u){
     const n=Math.floor(u/2)*2,p=u-n;if(p>=1)return u;
     return n+(p<.4?p*1.375:p<.72?.55+(p-.4)*.16:.6012+(p-.72)*1.4243)
   }
   const decoy=()=>next()&&has(next(),'decoy')?-next().dir*Math.max(58,next().width+10):0;
   function meter(){
     const b=next(),u=time*speed/b.span;
     // Both changes vanish at the middle of a pass, so good timing always works.
     const v=has(b,'feint')?feint(u):u,z=(has(b,'gale')?v+feel.gale*Math.sin(2*Math.PI*v):v)*Math.PI/2;
     const float=has(b,'float')?Math.sin((u-1)*Math.PI*.9)*(feel.drift[0]+(feel.drift[1]-feel.drift[0])*a.r/9)*b.dir:0;
     const wave=k===0?-Math.cos(z):k===1?-Math.cos(z)*.90:
         k===2?Math.sin(-1.35*Math.cos(z)):k===3?clamp((hard?z*2/Math.PI:u)-1,-1,1):-Math.cos(z);
     const wind=b.gust?(wear('wind')?.5:1)*Math.max(.2,1-gain('wind')/100)*Math.sin(4*z+b.i)*(a.r===5?19:12):0;
     const curl=wild()&&k===3?7*Math.sin(u*Math.PI*2):0;
     const raw=(wave*(k===3?119:101)+wind+curl)*b.dir;
     const offset=k===1?raw:clamp(b.x+raw,-170,170)-b.x;
     const path=k===1?b.x-float*.7:b.x+offset;
     const goal=k===1?clamp(b.x-offset*.69,-145,145):b.x-float*.7;
     const rock=k===2&&b.danger&&u%2<.83;
     const ok=Math.abs(path-goal)<=radius()&&!rock;
     const diff=path-goal;
     const prize=ok&&wild()&&[u<=1.09&&Math.abs(diff)<20,false,side()*diff>=17,
       u>=1.08&&diff*b.dir>=9,false][k];
     return {path,goal,ok,rock,offset,u,prize}
   }
   function reset(){
     spark=pressing=caught=false;time=flight=idle=0;held=false;rain=null;from=end=landing=levels[a.i].x+off;
     state=a.i===length?'done':'ready';
     speed=(wild()&&k===0?1.17:1)*(a.perk===2?.85:1)*(a.assist>=slowed?.85:1)
   }
   function catchRing(){
     if(state==='flight'&&wild()&&k===1&&!reason&&!spark&&flight/duration()>=.18&&flight/duration()<=.86){
       spark=true;if(next().spring)caught=true;return true
     }
     if(state!=='flight'||!next().spring||caught||reason)return false;
     const u=flight/duration();
     if(wear('bell')?(u<.12||u>.94):(u<.25||u>.8))return false;
     caught=true;return true
   }
   function down(){
     if(state==='done'||state==='flight'||state==='fall'||held)return;
     if(k===4&&state==='boost'){pressing=true;commit();return}
     if(state!=='ready')return;
     if(k===2||k===3){state='hold';held=true;time=0}
     else if(k===4){state='boost';time=0}
     else commit()
   }
   function up(){
     pressing=false;held=false;if(state==='hold')commit()
   }
   // On the ledge: a stroll, a shower of pinecones, an acorn left at one end.
   function stand(){return levels[a.i].width/2-6}
   function walk(dir,dt){
     if(!live||state!=='ready'||!dir)return false;
     off=clamp(off+dir*feel.pace*dt,-stand(),stand());from=levels[a.i].x+off;return true
   }
   // Pinecones aim at where the hiker stood. The first one leaves time for the first pass.
   function shower(dt){
     const b=levels[a.i];if(!live)return '';
     if(b.nut&&a.eaten!==a.i&&Math.abs(off-b.nut*(b.width/2-14))<9){a.eaten=a.i;a.nuts=(a.nuts||0)+1;a.score+=50;if(hard)a.sun=Math.min(a.dayMax,a.sun+feel.acorn);return 'nut'}
     if(!b.cone)return '';
     rain??={x:off,t:0,long:Math.max(1.75,next().span/speed*1.4)};
     const was=rain.t;rain.t+=dt;
     if(was<rain.long&&rain.t>=rain.long&&Math.abs(off-rain.x)<feel.hit)return 'cone';
     if(rain.t>=rain.long+.3)rain={x:off,t:0,long:Math.max(1.05,1.5-a.r*.04)};
     return ''
   }
   function camp(){
     if(hard)a.kind=(a.kind||0)+1;
     Object.assign(a,a.camped,{hp:most(),ropes:Math.min(3,spare+(a.kind||0)),assist:0,streak:0,returns:(a.returns||0)+1});delete a.detour;if(hard)a.sun=a.dayMax=daylight();off=0;reset();return 'return'
   }
   // For an ad, twice per trail at most: stand up again on the same ledge.
   function revive(){if(state!=='spent')return;a.hp=3;a.saved=(a.saved||0)+1;if(a.saved>1)a.ropes=Math.max(a.ropes,Math.min(cap,a.ropes+2));a.assist=0;slid=false;if(hard)a.sun=Math.max(a.sun,feel.dusk);off=0;reset()}
   function commit(){
     const m=meter();spark=!!m.prize;end=m.path;landing=m.goal;state='flight';flight=0;held=false;
     reason=m.rock?'rock':m.ok?'':decoy()&&Math.abs(m.path-m.goal-decoy())<radius()?'fake':'miss'
   }
   function tick(dt){
     if(state==='done'||state==='spent')return;
     a.time+=dt;
     if(state==='fall'){
       flight+=dt;if(flight>=.47){
         if(modern&&a.hp<=0){
           // Out of hearts: back to the last camp with what was earned up to there.
           // Every return to the same camp is a little kinder: wider landings, another rope, a longer day.
           if(hooks.spent?.(a)){state='spent';return 'spent'}
           return camp()
         }
         // Without a rope the hiker slides down, but never past a camp or the start of a trial.
         if(hard&&slid){a.i=Math.max(Math.floor(a.i/24)*24,a.detour?a.detour.end-6:0,a.i-feel.drop);slid=false}
         off=0;reset();return 'retry'}return
     }
     if(state==='flight'){
       flight+=dt;
       if(flight<duration())return;
       if(reason)return fail(reason);
       const b=next(),error=Math.abs(end-landing),precise=error<=15+(wear('cap')?3:0)+gain('precise');
       const star=b.bonus&&Math.abs(end-landing-b.shard*(b.width/2-11))<14+(wear('star')?7:0)+gain('star');
       const pet=b.friend&&(precise||wear('moss')&&error<=24+(wear('cap')?3:0));
       const detour=wild()?a.detour:null;
       a.i++;a.assist=0;a.streak=precise?a.streak+1:0;a.best=Math.max(a.best,a.streak);
       if(star)a.stars++;if(pet)a.friends++;
       a.score+=100+(precise?50:0)+(star?200:0)+(pet?350:0)+(b.spring?80:0);
       if(caught){
         a.rings=(a.rings||0)+1;a.score+=300;
         if(a.rings%3===0)a.ropes=Math.max(a.ropes,Math.min(cap,a.ropes+1))
       }
       if(a.perk===3)a.score+=25;
       if(wear('hawk')&&precise)a.score+=35;
       if(wear('crown')&&star)a.score+=150;
       if(wear('maple')&&caught)a.score+=200;
       if(wear('comet'))a.score+=30;
       if(wear('aurora')&&a.streak&&a.streak%4===0)a.ropes=Math.max(a.ropes,Math.min(cap,a.ropes+1));
       if(a.streak&&a.streak%6===0)a.ropes=Math.max(a.ropes,Math.min(cap,a.ropes+1));
       if(hard&&precise)a.sun=Math.min(a.dayMax,a.sun+feel.glow);
       let special='';
       if(b.fork){
         if(error>=22){a.detour={end:a.i+6,hits:0};special='fork'}
         else{a.ropes=Math.max(a.ropes,Math.min(cap,a.ropes+1));special='safe'}
       }else if(detour){
         if(spark||k===4&&pressing){
           detour.hits++;a.score+=120;special='spark'
         }
         if(a.i===detour.end){
           if(detour.hits>=4){a.seals=(a.seals||0)+1;a.score+=800;special='seal'}
           else special='merge';
           delete a.detour
         }
       }
       if(modern&&b.rest&&a.i%24===0&&a.i<length){
         a.hp=hard&&a.r>4?Math.min(most(),a.hp+1):most();a.ropes=Math.max(spare,a.ropes);a.perk=hard?0:a.perk;
         if(hard){a.score+=Math.round(a.sun)*10;a.sun=a.dayMax=daylight()}
         a.camped=snap();a.kind=0
       }
       const ring=caught;off=live?clamp(end-landing,-stand(),stand()):0;reset();
       return state==='done'?'summit':b.rest?(a.i%24===0?'camp':special||'pass'):ring?'ring':pet?'friend':star?'star':special|| (precise?'perfect':'land')
     }
     if(hard){a.sun-=dt;if(a.sun<=0){a.sun=feel.dusk;return fail('dark')}}
     if(state==='ready'){const e=shower(dt);if(e==='cone')return fail('cone');if(e)return e}
     if(state==='ready'&&k>=2){idle+=dt;if(has(next(),'chase')&&idle>feel.wait&&a.assist<mercy)return fail('slide');return}
     time+=dt;
     const u=time*speed/next().span;
     if(k===0&&next().danger&&u>2.65+(wear('snow')?1*speed/next().span:0)&&a.assist<mercy)return fail('slide');
     if(has(next(),'chase')&&u>feel.once&&a.assist<mercy)return fail(k<2?'slide':'late');
     if((k===3||k===4)&&u>1.95)return fail('late')
   }
   function fail(why){
     reason=why;flight=0;held=false;state='fall';a.miss++;a.streak=0;a.assist++;
     slid=false;
     // Being struck always costs health; the rope only catches falls.
     const hit=modern&&(why==='cone'||why==='rock');
     if(hit&&a.guard>0)a.guard--;else if(a.ropes&&why!=='dark'&&!hit)a.ropes--;else{slid=why!=='dark'&&!a.ropes;if(modern)a.hp--;a.falls++;a.score=Math.max(0,a.score-80)}
     if(modern&&a.hp<=0&&gain('phoenix')&&!a.risen){a.risen=1;a.hp=2}
     return why
   }
   function duration(){return k===3?.42:k===4?.48:next()?.spring?.49:.68}
   reset();if(modern&&a.hp<=0&&hooks.spent?.(a))state='spent';
   return {a,levels,next,reset,tick,camp,revive,meter,down,up,radius,duration,
    catchRing,walk,live,hard,cap,mercy,get reason(){return reason},swell,decoy,get rain(){return rain},get off(){return off},wild,side,has:t=>modern&&state!=='done'&&has(next(),t),limit:()=>feel.once,wait:()=>feel.wait,get idle(){return idle},get spark(){return spark||k===4&&pressing},get caught(){return caught},get state(){return state},get t(){return time},get f(){return flight},
    get from(){return from},get end(){return end},get landing(){return landing}}
 }
 return {course,create,fresh,length,twists,hardTwists,feel}
})();
