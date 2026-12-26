'use strict';
// A relay is optional. The clock only advances during active climbing.
const Relay=(()=>{
 const say=(ko,en,zh)=>save.lang==='en'?en:save.lang==='zh'?zh:ko;
 const fmt=x=>(x/1000).toFixed(1)+'s';
 const key=a=>course(a)+'-'+a.route+(a.long>54?'-tall':a.long?'-long':''); // longer hikes keep their own best times
 function offer(a){
   if(!a.patrol||a.sky)return '';
   return btn((a.relay?'◆ ':'◇ ')+say('능선 릴레이','Ridge relay','山脊接力')+'<small>'+say('켜기 / 끄기 · 별 1개마다 2초 단축','Toggle · Each star cuts 2 seconds','开关 · 每颗星减时2秒')+'</small>','relay',!!a.relay)
 }
 function toggle(){
   run.relay=run.relay?null:{elapsed:0,stars:run.stars||0,splits:[]};screens('path')
 }
 function time(a){return Math.max(0,Math.round(a.relay.elapsed*1000)-2000*((a.stars||0)-a.relay.stars))}
 function landing(a){
   if(!a.relay)return;
   const r=a.relay;
   if(a.i===24||a.i===Ridge.base(a)||a.i===topStep()){
     r.splits.push(time(a));const best=save.times?.[key(a)];
     const delta=best?r.splits.at(-1)-best[r.splits.length-1]:null;
     r.note=(delta===null?fmt(time(a)):(delta>0?'+':'')+fmt(delta));r.at=a.i
   }
 }
 function finish(a){
   if(!a.relay)return;
   const times=save.times??={},k=key(a),best=times[k],t=a.relay.splits[2];
   if(t==null)return;
   const record=!best||t<best[2];
   if(record){times[k]=a.relay.splits;a.reward+=20}
   a.mark=say('릴레이','Relay','接力')+' '+fmt(t)+' · '+(record?say('신기록 +20','New best +20','新纪录 +20'):say('최고 ','Best ','最佳 ')+fmt(best[2]))+'<br>'+a.mark
 }
 function hud(a){
   if(!a.relay||mode!=='play')return;
   const r=a.relay,v=r.at!=null&&a.i-r.at<3?r.note:fmt(time(a));
   box(-48,113,96,22,'#112841ef');text('◆ '+v,0,129,14,'#95ffe0',2)
 }
 function title(){return say('수호전 연습 · 기록','Trials & records','试炼与纪录')}
 function show(){
   const wins=Journal.wins();
   const forest=say('숲길','Forest','森林'),cliff=say('암벽','Cliff','岩壁');
   const record=(i,route)=>{const r=save.times?.[i+'-'+route+'-tall']||save.times?.[i+'-'+route+'-long']||save.times?.[i+'-'+route];return r?fmt(r[2]):'—'};
   ui.innerHTML=panel(title(),say('완등한 산에서 수호전만 연습해요. 힌트 없이 3단계를 마치면 최소 터치 수가 기록돼요.','Practice on peaks you have climbed. Beat all 3 rounds without hints to record your fewest taps.','可练习已登顶的山峰。不用提示完成三轮即可记录最少点击次数。'),
     ...badges.map(([name],i)=>'<button data-id="practice-'+i+'" '+(wins[i]?'':'disabled')+'>'+name+' · '+(wins[i]?(save.trials?.[i]?save.trials[i]+say('회',' taps','次'):say('기록 없음','No record','暂无纪录')):say('미완등','Locked','未登顶'))+'<small>'+forest+' '+record(i,'forest')+'　'+cliff+' '+record(i,'cliff')+'</small></button>'),btn(say('산행 여권','Passport','登山护照'),'book'))
 }
 function practice(k){
   if(mode!=='records'||!Journal.wins()[k])return;
   run={practice:true,seorak:k===1,halla:k===2,jiri:k===3,wol:k===4};screens('boss')
 }
 function complete(b){
   const n=b.totalTaps,records=save.trials??={};
   if(!b.assisted&&n)records[b.k]=Math.min(records[b.k]||Infinity,n);
   if(!run.practice)return false;
   store();screens('records');
   ui.querySelector('.panel p').textContent=badges[b.k][0]+' · '+n+say('회',' taps','次')+' · '+(b.assisted?say('힌트 사용','Hints used','已用提示'):say('최소 ','Best ','最佳 ')+records[b.k]);return true
 }
 return {offer,toggle,landing,finish,hud,title,show,practice,complete,say}
})();
