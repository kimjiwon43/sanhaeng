'use strict';
const Ridge=(()=>{
 const titles=['성벽 질주','빙벽 용오름','분화구 숨결','구름 숲길','달빛 종루'];
 const colors=['#ff9564','#75edff','#ffcc46','#93fa81','#f8a5ff'];
 const clues=['1.15초 안에 중앙으로','두 번 탭 · 금색에 도약','수확! 타이밍에 출발','벌꿀 옆길을 탭 · H','흔들다리 종을 탭'];
 // A long hike adds stages of 18 ledges, each ending at a rest stop, between the gear camp and the last ridge.
 const base=a=>[36,42,45,48,39][course(a)]+(a.long||0);
 const active=(a,i)=>a.ridge&&i>=base(a)&&i<base(a)+18;
 const gate=(a,i)=>active(a,i)&&(i-base(a))%3===a.phase;
 function build(a,b,i){
   if(!active(a,i-1))return;
   const special=gate(a,i-1);
   b.crack=false;
   if(i===topStep())b.w=155;
   else if(!special){b.w=88;b.moving=(i+a.phase)%2===0}
   if(!special)return;
   if(a.wol)Object.assign(b,{bridge:true,moving:true,w:100,x:clamp(b.x,-96,96)});
   else if(a.jiri){b.fork=b.x>0?-112:112;b.moving=false}
   else if(a.seorak){b.snow=true;b.moving=false}
   else if(!a.halla){b.w=98;a.levels[i-1].crack=true}
 }
 function hint(a){
   const k=course(a);
   return titles[k]+' '+a.seals+'/6 · '+(gate(a,a.i)?(k===1&&save.liftLearned?'↑↑':clues[k]):'빛나는 깃발에서 도전')
 }
 function flag(a,i,x,y){
   if(!gate(a,i))return;
   const u=x+(x>0?-1:1)*28,v=y-52;
   box(u-2,v,5,52,ink);box(u,v,2,51,cream);
   for(let j=0;j<6;j++){
     const h=19-j*2,d=Math.round(2*Math.sin(now*5-j*.7));
     box(u+2+j*4,v+d-2,5,h+4,ink);box(u+2+j*4,v+d,4,h,colors[course(a)])
   }
   box(u+7,v+6,6,5,cream)
 }
 function hit(a,i,ok){
   if(!gate(a,i)||!ok)return false;
   a.seals++;a.score+=450;a.nuts+=3;ping(92,.24,.06);ping(99,.25,.04,.09);return true
 }
 function finish(a){
   const k=course(a),r=save.ridges??={},old=r[k]||0;
   const extra=(Math.max(old,a.seals)-old)*5;
   r[k]=Math.max(old,a.seals);a.reward+=extra;
   a.mark=titles[k]+' '+a.seals+'/6 · 최고 '+r[k]+(extra?' · +'+extra:'')+'<br>'+a.mark
 }
 return {titles,base,active,gate,build,hint,flag,hit,finish}
})();
