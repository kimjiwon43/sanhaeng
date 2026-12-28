'use strict';
// The tutorial is played, not read: the first ledges of the first climb each ask for one thing, and doing it opens the next.
// Falling costs nothing here. It can always be skipped, and Settings starts it again as a drill that leaves no trace.
const Tutorial=(()=>{
 const T=(...s)=>Relay.say(...s);
 // One row per step. `set` shapes the ledge ahead, `say` is [touch, keyboard] in three languages, `done` is asked after each landing.
 const steps=[
  {id:'jump',say:()=>[['빛나는 발판을 톡 눌러 점프해요','Tap the glowing ledge to jump','点一下发光的踏板来跳跃'],
    ['[Space] 를 누르거나 발판을 클릭해 점프해요','Press [Space] or click the ledge to jump','按 [Space] 或点击踏板来跳跃']]},
  {id:'aim',set:b=>{b.w=Math.max(b.w,120)},say:()=>[['누른 채 움직여 ▼ 를 금빛에 맞추고, 손을 떼요','Hold and slide ▼ onto the gold, then let go','按住并滑动，把 ▼ 对准金色后松手'],
    ['[A] 를 누르고 [←] [→] 로 ▼ 를 금빛에 맞춘 뒤 [Space]','Press [A], move ▼ onto the gold with [←] [→], then [Space]','按 [A]，用 [←] [→] 把 ▼ 对准金色，再按 [Space]']],done:g=>g.held||g.tries>1},
  {id:'walk',set:(b,a)=>{b.x=a.levels[a.i].x>0?-119:119},say:()=>Walk.need()?[['멀어요! '+way()+' 를 꾹 눌러 발판 끝까지 걸어가요','Too far! Hold '+way()+' to walk to the edge','太远了！按住 '+way()+' 走到踏板边缘'],
    ['멀어요! ['+key()+'] 를 꾹 눌러 발판 끝까지 걸어가요','Too far! Hold ['+key()+'] to walk to the edge','太远了！按住 ['+key()+'] 走到踏板边缘']]:
    [['이제 닿아요! 발판을 눌러 점프!','Now it is in reach. Tap to jump!','够得到了！点踏板跳过去！'],['이제 닿아요! [Space] 로 점프!','Now it is in reach. Jump with [Space]!','够得到了！按 [Space] 跳！']]},
  {id:'ring',set:(b,a,g)=>{g.ring=a.i;b.x=clamp(b.x,-90,90)},say:()=>[['하얀 막대가 초록 칸에 올 때 화면을 눌러요','Tap when the white bar is on green','白条到绿色区域时点屏幕'],
    ['하얀 막대가 초록 칸에 올 때 [Space]','Press [Space] when the white bar is on green','白条到绿色区域时按 [Space]']]},
  {id:'rock',set:b=>{b.hz='rock'},say:()=>[['돌이 떨어져요! 빨간 ! 가 사라지면 점프해요','Falling rocks! Jump when the red ! clears','有落石！红色 ! 消失后再跳'],
    ['돌이 떨어져요! 빨간 ! 가 사라지면 [Space]','Falling rocks! Press [Space] when the red ! clears','有落石！红色 ! 消失后按 [Space]']]},
  {id:'life',say:()=>{const s=['떨어지면 줄이 먼저 줄고, 줄이 없으면 체력이 줄어요. 점프!','A fall uses a rope first, then health. Jump on!','失足先消耗绳索，没有绳索才减体力。继续跳！'];return [s,s]}}
 ];
 let shown='',drilling=false,top=0;
 const guide=()=>run?.guide,active=()=>mode==='play'&&!!guide(),step=()=>steps[guide().n];
 const dir=()=>run.levels[run.i+1].x>run.levels[run.i].x?1:-1,way=()=>dir()<0?'◀':'▶',key=()=>dir()<0?'←':'→';
 const words=()=>T(...step().say()[Settings.touch()?0:1]).replace(/\[(.+?)\]/g,'<kbd>$1</kbd>');
 // A new hiker's first climb, or a drill asked for in Settings.
 function begin(a){
   if(drilling)a.drill=true;
   if(drilling||a.first&&!save.tutorial)a.guide={n:0,tries:0}
 }
 function prepare(){
   const a=run,g=a.guide,b=a.levels[a.i+1];
   Object.assign(b,{crack:false,moving:false,star:0,bird:false,w:Math.max(108,b.w)});delete b.hz;delete g.ring;
   step().set?.(b,a,g)
 }
 function draw(){
   const g=guide();shown='';
   return '<div id="coach"><div class="coachTop"><b>'+T('튜토리얼','Tutorial','教程')+'</b><span role="img" aria-label="'+(g.n+1)+' / '+steps.length+'">'+steps.map((s,i)=>'<i class="'+(i<g.n?'done':i===g.n?'now':'')+'"></i>').join('')+'</span><button data-id="tut-skip">'+T('건너뛰기','Skip','跳过')+'</button></div><p role="status"></p><small></small></div>'
 }
 // Words follow what the player is doing, without redrawing the screen.
 function tick(){
   const on=active(),pads=document.querySelectorAll('#pads button'),walk=on&&!fly&&step().id==='walk'?Walk.need():0;
   pads.forEach(b=>b.classList.toggle('coached',+b.dataset.walk===walk));
   document.querySelector('#bar .tag')?.classList.toggle('coached',on&&step().id==='life');
   const box=document.querySelector('#coach');if(!on||!box||fly)return;
   const s=words(),n=guide().note||'';if(s+n===shown)return;shown=s+n;
   box.querySelector('p').innerHTML=s;box.querySelector('small').textContent=n
 }
 function launched(held){const g=guide();if(g){g.held=held;g.note=''}}
 function landed(){
   const g=guide();if(!g)return;
   g.tries++;
   if(step().done&&!step().done(g)){g.note=T('이번엔 누른 채로 맞춰 봐요','Try holding this time','这次试着按住瞄准');prepare();screens('play');return}
   g.n++;g.tries=0;g.note='';ping(84,.18,.05);ping(91,.24,.05,.07);
   if(g.n>=steps.length){end('done');return}
   prepare();screens('play')
 }
 // Practice falls are free, and say what went wrong.
 function caught(why){
   const a=run,g=guide();if(!g)return false;
   RangeFx.fall(fly?fly.end:feet(),-(a.i+(fly?1:0))*120);if(grip())a.slips=(a.slips||0)+1;
   aim=queue=fly=null;a.combo=0;a.offset=0;a.land=a.hurt=clock;ping(41,.4);
   g.note=(why&&Hazard.reason(why)?Hazard.reason(why)+' · ':'')+T('연습이라 줄지 않아요. 다시!','Practice falls are free. Again!','练习中不会扣减，再来！');
   screens('play');return true
 }
 function end(result){
   const a=run,g=a.guide,again=a.drill?'yes':'no';delete a.guide;save.tutorial=1;
   Metrics.log('tutorial',{result,steps:g.n,secs:Math.round(clock),again});
   if(a.drill){a.done=true;store();screens(result==='done'?'drilled':'home');return}
   screens('play');
   if(result==='done')RangeFx.heading(T('준비 끝!','You are ready!','准备好了！'),T('이제 정상까지 올라가요','Now climb to the summit','现在登上山顶吧'))
 }
 const skip=()=>{if(guide())end('skip')};
 function replay(){drilling=true;try{start()}finally{drilling=false}}
 const finished=()=>panel(T('튜토리얼 끝!','Tutorial complete!','教程完成！'),T('이제 진짜 산에 올라가 볼까요?','Ready for a real mountain?','准备好去真正的山了吗？'),btn(T('홈으로','Home','主页'),'home',true),btn(T('튜토리얼 다시 하기','Play it again','再玩一次'),'tut-again'));
 // ---- a pointing hand and corner marks on the thing to touch
 const hand=['  ##    ',' #ww#   ',' #ww#   ',' #ww### ',' #wwwww#','##wwwww#','#wwwwww#',' #wwwww#','  #www# ','  ##### '];
 function finger(x,y,down){
   const s=4,v=y+(down?0:9);
   hand.forEach((r,j)=>{for(let k=0;k<8;k++)if(r[k]!==' ')box(x-8+k*s,v+j*s,s,s,r[k]==='#'?ink:'#fff6dc')});
   if(down)for(const d of [-1,1]){box(x-4+d*18,v-6,8,4,'#ffe06d');box(x-2+d*12,v-14,4,8,'#ffe06d')}
 }
 function corners(x,y,w,h){
   const q=5+Math.round(Math.sin(now*6)*3);
   for(const i of [-1,1])for(const j of [-1,1]){
     const u=x+i*(w/2+q),v=y+j*(h/2+q);
     box(i<0?u-2:u-14,v-2,16,6,ink);box(u-2-(i>0?2:0),j<0?v-2:v-12,6,16,ink);
     box(i<0?u:u-12,v,12,3,'#ffe06d');box(u-(i>0?2:0),j<0?v:v-10,3,12,'#ffe06d')
   }
 }
 function mark(yp){
   if(!active()||fly)return;top=yp(run.i+1);
   const a=run,id=step().id,x=pos(a.i+1,clock),y=yp(a.i+1),tap=(now*1.3)%1<.4;
   if(id==='walk'&&Walk.need()||id==='rock'&&Hazard.danger())return;
   if(id==='ring'){
     const tx=clamp(a.levels[a.i+1].x,70-W/2,W/2-70),good=Math.abs(tension())<.4;
     corners(tx,yp(a.i)-169,140,24);finger(tx,yp(a.i)-150,good);return
   }
   if(aim)return;
   corners(x,y+2,a.levels[a.i+1].w,22);
   finger(id==='aim'?x+Math.sin(now*2.2)*34:x,y+17,id==='aim'||tap)
 }
 return {steps,ledge:()=>top,get drilling(){return drilling},begin,prepare,draw,tick,launched,landed,caught,skip,replay,finished,mark,active,on:()=>!!guide(),ring:i=>guide().ring===i,far:()=>!!guide()&&step().id==='walk'}
})();
