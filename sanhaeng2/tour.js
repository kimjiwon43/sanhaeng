'use strict';
// The great traverse: all five mountains in a row on one set of hearts and ropes, then round again, rougher each lap.
// `save.tour` waits between two mountains; `run.tour` travels with the hike, so a saved hike resumes with it.
const Tour=(()=>{
 const say=(...t)=>Relay.say(...t),full=5;let lap=0;
 const names=['북한산','설악산','한라산','지리산','월출산'];
 const open=()=>(Journal.wins().filter(n=>n>0).length)>=3;
 const valid=t=>!!t&&['n','score','steps','miss','hp','rope'].every(k=>Number.isInteger(t[k])&&t[k]>=0);
 const place=n=>(n>=5?say((Math.floor(n/5)+1)+'바퀴 · ','Lap '+(Math.floor(n/5)+1)+' · ','第'+(Math.floor(n/5)+1)+'圈 · '):'')+(n%5+1)+'/5';
 const title=()=>say('대종주','Grand Traverse','大纵走');
 function link(){
   if(!open())return '';
   const t=save.tour,b=save.tourBest;
   return btn('⛰ '+title()+(t?' · '+Locale.tr(names[t.n%5])+' '+place(t.n):'')+'<small>'+(t?say('이어서 출발 · 총 ','Continue · ','继续 · 共')+t.steps+say('구간',' ledges','段'):b?say('최고 ','Best ','最佳 ')+b.steps+say('구간 · ',' ledges · ','段 · ')+b.n+say('개 산',' peaks','座山'):say('다섯 산을 한 번에 · 체력과 안전줄이 이어져요','Five peaks in a row · health and ropes carry over','五座山连续攀登 · 体力与安全绳延续'))+'</small>','tour')
 }
 function go(){
   if(save.trip||!open())return;
   const t=valid(save.tour)?save.tour:{n:0,score:0,steps:0,miss:0,hp:0,rope:0},k=t.n%5;
   lap=Math.floor(t.n/5);let off;
   try{off=start(false,false,k===1,k===2,k===3,k===4)}finally{lap=0}
   if(!off)return;
   if(t.n){const more=run.packed?1:0;run.hp=clamp(t.hp+1,2,full)+more;run.rope=clamp(t.rope+1,1,full)+more}
   run.tour=t;delete save.tour;screens('play');RangeFx.heading(Locale.tr(names[k]),title()+' '+place(t.n))
 }
 function finish(a,win){
   if(!a.tour)return;
   const t=a.tour,sum={n:t.n+(win?1:0),score:t.score+a.score,steps:t.steps+a.i,miss:t.miss+a.misses,hp:Math.max(0,a.hp),rope:Math.max(0,a.rope)};
   const b=save.tourBest;a.tourNew=!b||sum.steps>b.steps;
   if(a.tourNew)save.tourBest={n:sum.n,steps:sum.steps,score:sum.score};
   a.tourSum=sum;
   if(!win){delete save.tour;return}
   save.tour=sum;const gift=sum.n%5?10*(sum.n%5):150;a.reward+=gift;
   if(sum.n%5===0)save.tourLaps=(save.tourLaps||0)+1;
   a.mark=title()+' · '+(sum.n%5?sum.n%5+'/5':say('다섯 산 완주!','All five peaks!','五座山全部完成！'))+' · +'+gift+'<br>'+(a.mark||'')
 }
 const note=a=>a.tourSum?'<small>'+title()+' · '+a.tourSum.steps+say('구간',' ledges','段')+' · '+a.tourSum.score.toLocaleString('en-US')+say('점',' pts','分')+(a.tourNew?' · '+say('신기록!','New best!','新纪录！'):'')+'</small>':'';
 function next(a){
   if(!a.tourSum)return '';
   if(!save.tour)return btn(say('대종주 다시','New Grand Traverse','重新大纵走'),'tour');
   const t=save.tour;
   return btn(say('다음 산으로 · ','Next peak · ','下一座山 · ')+Locale.tr(names[t.n%5])+'<small>♥ '+clamp(t.hp+1,2,full)+' · '+say('줄 ','Ropes ','绳 ')+clamp(t.rope+1,1,full)+(t.n%5?'':' · '+say('더 험해져요','It gets rougher','更加险峻'))+'</small>','tour',true)
 }
 return {link,go,finish,note,next,valid,lap:()=>lap}
})();
