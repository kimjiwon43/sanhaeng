'use strict';
// Optional launch gestures. Never take over ordinary horizontal aim or a buffered jump.
const Moves=(()=>{
 const labels=[
 ['별 도약','Star vault','摘星跃'],
 ['빙벽 고정','Ice pick','冰镐固定'],
 ['수확할 때 회전','Spin when ripe','成熟时旋转'],
 ['꿀줄 타기','Vine swing','藤蔓荡'],
 ['풍경종 반동','Bell rebound','风铃反弹']
 ];
 function offer(){
   if(!run.patrol||run.sky||grip()||lift())return;
   const b=run.levels[run.i+1],k=course(run);
   if(!b||![b.star,b.crack,grove(),b.fork,b.bridge][k])return;
   const dir=['↑','↓','↑',b.fork<0?'↖':'↗',bell(b)<0?'↙':'↘'][k];
   return {k,b,dir}
 }
 function hint(){
   const m=offer();
   if(m&&save.learnedMoves?.[m.k])return m.dir;
   return m?m.dir+' '+Relay.say(...labels[m.k])+' · '+Relay.say('밀기','Swipe','滑动')+' / E':''
 }
 function use(dx,dy){
   const m=offer();if(!m||fly||queue)return false;
   const {k,b,dir}=m;
   if(dy!=null){
     if(Math.abs(dy)<42||Math.abs(dx)>Math.abs(dy)*2)return false;
     if((dy>0)!==[1,4].includes(k))return false;
     if(k>=3&&dx*('↖↙'.includes(dir)?-1:1)<23)return false
   }
   if(k===2&&!canPick()){message(Relay.say('노란 칸에서 회전','Spin on yellow','进入黄色区域再旋转'));aim=null;return true}
   launch();
   fly.move=k;
   fly.end=[arrival()+b.star*(b.w/2-11),arrival(),arrival(),b.fork,arrival()+bell(b)][k];
   ping(80+k,.22);return true
 }
 function landed(a,b){
   if(fly.move==null)return;
   if(fly.move===1){b.crack=false;a.shelter=a.i+3}
   if(fly.move===3)b.crack=false;
   if(fly.move===2)a.juice=a.i+5;
   (save.learnedMoves??={})[fly.move]=true;
   a.score+=120;a.nuts+=2;ping(98,.24)
 }
 function trail(x,y,t){
   if(fly?.move==null)return;
   const color=['#ffe06d','#a2ebff','#ff9b49','#fff19b','#eca4ff'][fly.move];
   for(let j=0;j<6;j++){
     const u=j*Math.PI/3+t*10;
     box(x+Math.cos(u)*24,y-23+Math.sin(u)*17,5,5,color)
   }
 }
 return {use,hint,landed,trail}
})();
