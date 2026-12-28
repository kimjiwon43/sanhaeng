'use strict';
// What each stretch of a base hike asks of the player. Every kind needs a different decision:
// drop: step aside · slip: walk against the slide (both in walk.js)
// rock: when · run: how fast · swing: how far ahead · mist: from memory · fake: which one.
// On the last ridge of later peaks a second decision joins in: rocks also fall on swings and false ledges.
// `level` is the peak's place in the order, two higher on the steep trail, and up to three higher after wins there.
 // A ledge carries its kind in `hz` (and `rock`), so an unfinished hike keeps it and older saves stay as they were.
const Hazard=(()=>{
 const T=(...s)=>Relay.say(...s);
 // Test pages check the older rules with fixed inputs, so they climb without hazards.
 const on=location.search!=='?qa';
 const tune={
  pool:[['rock','drop','run','swing'],['slip','fake','rock','run'],['mist','drop','swing','slip','run'],['slip','fake','mist','drop','rock','swing'],['drop','mist','fake','slip','swing','run'],['drop','fake','slip','mist','swing','run'],['drop','fake','slip','mist','swing','run']],
  rock:[2.3,2.1,2,1.9,1.8,1.7,1.6], // seconds between falls
  hit:[.4,.8],                        // part of a fall that strikes a hiker who lands
  run:[1.5,1.4,1.32,1.26,1.2,1.1,1],     // seconds a brittle ledge holds
  sway:[66,72,76,80,84,90,96],pace:2.1,       // swing width and speed
  look:[.95,.85,.75,.7,.65,.55,.45],gap:2.5,    // how long a vanishing ledge shows
  tell:[1.1,1.3,1.5,1.6,1.8,2.1,2.4],         // seconds between trembles of a false ledge
  both:[.25,.5,.6,.6,.8,1,1],              // share of ridge ledges with rocks as well
  tide:[.36,.41,.45,.49,.53,.6,.65],lead:4.2   // cloud sea, in ledges per second
 };
 const names={
  rock:[['낙석 구간','Rockfall','落石区'],['! 표시가 사라지면 점프','Jump when the ! clears','“!”消失后再跳']],
  run:[['무너지는 길','Crumbling run','崩塌之路'],['멈추지 말고 계속 점프!','Keep jumping, don\'t stop!','别停，连续跳！']],
  swing:[['그네 발판','Swinging ledges','秋千踏板'],['발판이 갈 곳을 미리 노려요','Aim where it is going','瞄准它要去的地方']],
  drop:[['솔방울 비','Falling pinecones','松果雨'],['그림자가 생기면 걸어서 피해요','Walk clear of the shadow','看到影子就走开']],
  slip:[['미끄러운 발판','Slippery ledges','滑溜踏板'],['미끄러지는 반대쪽으로 걸어요','Walk against the slide','逆着滑动方向走']],
  mist:[['사라지는 발판','Vanishing ledges','消失的踏板'],['발판 자리를 기억해요','Remember the ledge','记住踏板的位置']],
  fake:[['가짜 발판','False ledges','假踏板'],['흔들리는 쪽이 가짜예요','The trembling one is false','会抖动的是假的']]
 };
 const level=()=>Math.min(6,(run.tough||0)+(run.heat||0)+(run.steep?2:0));
 function plan(a){
   if(!on||a.sky||a.night||a.leg!=null)return;
   let seed=(a.layoutSeed^0x5bd1e995)>>>0;
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),top=topStep(a),p=Array(top+1).fill('');
   if(a.first){
     // One of each on the first mountain, after a dozen quiet ledges.
     for(const [k,from,to] of [['rock',13,16],['drop',18,21],['run',23,23],['swing',26,29],['drop',31,34],['rock',37,40],['fake',45,47],['run',49,51],['swing',53,56],['slip',57,59],['rock',62,64],['drop',65,67],['run',69,70],['swing',73,75],['slip',79,81],['rock',83,86]])for(let i=from;i<=to;i++)p[i]=k;
   }else{
     let bag=[],last='';
     for(let i=4;i<top;){
       if(!bag.length)bag=tune.pool[level()].map(k=>[rnd(),k]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
       let k=bag.shift();if(k===last&&bag.length){bag.push(k);k=bag.shift()}
       const n=4+Math.floor(rnd()*2);for(let j=0;j<n&&i<top;j++)p[i++]=k;
       last=k;i++
     }
   }
   a.plan=p;a.tide=-9
 }
 // Ledges that already ask for something special keep their own rule.
 const special=(a,i)=>gripAt(i)||lift(i)||Ridge.gate(a,i)||groveAt(i);
 function build(a,b,i){
   const k=a.plan?.[i];if(!k||i<4||i===12||i===24||rest(i,a)||i===topStep(a)||b.lookout)return;
   if(k==='drop'||k==='slip'){
     if(special(a,i)||b.fork||b.bridge)return;
     b.hz=k;b.crack=b.moving=false;b.w=Math.max(b.w,k==='drop'?104:88);
     // Rocks ahead make the hiker wait under the pinecones.
     if(k==='drop'&&!special(a,i-1)&&a.plan[i-1]===k)b.rock=true;
     ease(a,i);return
   }
   if(k==='run'){
     if(special(a,i)||b.fork||b.bridge)return;
     b.hz=k;b.crack=true;b.moving=false;return
   }
   if(special(a,i-1)||b.fork||b.bridge&&k!=='rock')return;
   if(k!=='rock'&&(rescueAt(i)||b.bird))return;
   b.hz=k;b.crack=false;
   // Deterministic, so a rebuilt ridge stays the same.
   if((k==='swing'||k==='fake')&&i>(a.steep?12:a.long?60:Ridge.base(a))&&((a.layoutSeed>>>3)+i*37)%100<tune.both[level()]*100)b.rock=true;
   if(k==='rock')return;
   b.moving=false;b.star=0;
   if(k==='swing'){b.x=clamp(b.x,-34,34);b.w=Math.max(b.w,64)}
   if(k==='fake'){b.x=(b.x<0?-1:1)*clamp(Math.abs(b.x),66,104);b.w=Math.min(b.w,92);b.twin=-b.x}
 }
 // Two questions at a time are enough: no rocks on a ledge that needs a walk to the edge under the pinecones.
 function ease(a,i){
   const b=a.levels[i],from=a.levels[i-1];
   if(b?.rock&&from?.hz==='drop'&&Walk.far(a,i))delete b.rock
 }
 const swing=(b,i,t)=>Math.sin(t*tune.pace+i*1.7)*tune.sway[level()];
 const fall=(i,t)=>{const u=t/tune.rock[level()]+i*.37;return u-Math.floor(u)};
 const struck=(i,t)=>{const u=fall(i,t);return u>tune.hit[0]&&u<tune.hit[1]};
 const next=()=>run.levels[run.i+1];
 const here=()=>next()?.hz||'';
 // Would a jump started right now be hit?
 const rocky=b=>b?.hz==='rock'||!!b?.rock;
 const danger=()=>rocky(next())&&struck(run.i+1,clock+flightTime);
 function hidden(i){
   const a=run,b=a.levels[i];if(b?.hz!=='mist'||i<=a.i)return false;
   if(i>a.i+1)return true;
   if(fly)return fly.t<.72;
   const t=clock-a.land;return t>tune.look[level()]&&t%tune.gap>.42
 }
 const blind=()=>here()==='mist'||here()==='fake';
 // Keyboard aim follows what a player can see, not the answer.
 function auto(){
   const b=next(),i=run.i+1;
   if(b.hz==='swing')return pos(i,clock+(b.rock?flightTime/2:0)); // with rocks to watch as well, half the lead is given
   if(b.hz==='mist'&&hidden(i))return keyboard+drift();
   // Of two ledges, the space bar takes the one on the side the hiker walked to.
   if(b.hz==='fake')return Math.abs(b.x)*((keyboard||Walk.side())<0?-1:1);
   // Space aims at where the ledge is now; leading a moving one is the player's job.
   return run.walk&&b.moving?pos(i,clock):arrival()
 }
 function trap(b,i){
   if(rocky(b)&&struck(i,fly.time))return 'rock';
   if(b.hz==='fake'&&Math.abs(fly.end-b.twin)<=landingWidth(b))return 'fake';
   return ''
 }
 const limit=()=>run.levels[run.i]?.hz==='run'?tune.run[level()]:0;
 // The cloud sea never falls far behind, so waiting always costs something.
 function tick(dt){
   const a=run;if(a.tide==null||a.first||fly)return false;
   if(a.i<4){a.tide=-9;return false}
   a.tide=Math.max(a.tide+tune.tide[level()]*dt,a.i-tune.lead);
   if(a.tide<a.i-.1)return false;
   a.tide=a.i-4;return true
 }
 function landed(){
   const a=run,k=under()||here();
   if(!k||k===a.hazard)return;
   a.hazard=k;const n=names[k];RangeFx.heading(T(...n[0]),T(...n[1]))
 }
 const under=()=>{const k=run.levels[run.i].hz;return ['run','drop','slip'].includes(k)?k:''};
 const far=()=>T('멀어요! ◀ ▶ 로 발판 끝까지 걸어가요','Too far! Walk to the edge with ◀ ▶','太远了！用 ◀ ▶ 走到边缘');
 function hint(){
   if(!run.plan||grip()||lift())return '';
   if(run.first&&Walk.need())return far();
   const k=under()||here();if(!k&&Walk.need()&&(save.walked||0)<14)return far();
   if(k==='drop'&&Walk.need())return T('그림자를 피해 발판 끝까지 걸어가 점프해요','Dodge the shadow, walk to the edge and jump','躲开影子，走到边缘再跳');
   if(k==='fake'&&!Settings.touch())return T('흔들리는 쪽이 가짜예요 · 진짜 쪽으로 걷고 스페이스','The trembling one is false · walk toward the real one, then Space','会抖动的是假的 · 朝真的一侧走，再按空格');
   return k?T(...names[k][1]):''
 }
 const reason=k=>({rock:T('낙석에 맞았어요','Hit by a falling rock','被落石砸中'),fake:T('가짜 발판이었어요','That ledge was false','那是假踏板'),
   tide:T('구름에 따라잡혔어요','The clouds caught you','被云海追上了'),cone:T('솔방울에 맞았어요','Hit by a pinecone','被松果砸中'),slip:T('미끄러졌어요','You slid off','滑下去了'),wind:T('바람에 밀렸어요, 바람 반대쪽을 노려요','Blown off, aim into the wind','被风吹偏了，瞄准逆风一侧'),short:T('너무 멀었어요','Too far to reach','距离太远'),slow:T('발판이 무너졌어요','The ledge crumbled','踏板塌了')})[k];
 // A vanished ledge leaves only a few glints, so nothing ever covers the scenery or the hiker.
 function veil(i,y){
   const span=Math.min(W-60,330);
   for(let n=0;n<7;n++){
     const t=(now*.55+n*.37+i*.21)%1,u=(n*83+i*47)%span-span/2,s=t<.5?t*2:2-t*2,v=y+n%3*9-6-t*10;
     c.globalAlpha=s*.8;box(u-1,v,2,2,'#ffffff');if(s>.7){box(u-4,v,8,1,'#dff6ff');box(u,v-3,1,8,'#dff6ff')}
   }
   c.globalAlpha=1
 }
 // The ledge blinks out in a few quick steps instead of being covered.
 function fade(i){
   if(run.levels[i]?.hz!=='mist'||i!==run.i+1||fly)return 1;
   const left=tune.look[level()]-(clock-run.land);return left<.3&&left>0&&Math.floor(left*20)%2?.35:1
 }
 function draw(a,b,i,x,y){
   // Ropes only on the ledge ahead, fading out above it.
   if(b.hz==='swing'&&i===a.i+1)for(const d of [-1,1])for(let k=0;k<1;k+=.09){
     const u=x+d*(b.w/2-8)+(b.x-x)*k*.55,v=y-6-104*k;c.globalAlpha=1-k*.8;
     box(u-3,v-10,6,11,ink);box(u-1,v-10,3,10,k%.18<.09?'#f0b765':'#c07c38');c.globalAlpha=1
   }
   if(b.hz==='fake'&&i>a.i){
     const live=i===a.i+1&&!fly,t=(clock-a.land)%tune.tell[level()],shake=live&&t>.25&&t<.62?Math.round(Math.sin(clock*70)*4):0;
     rock(b.twin+shake,y+(shake?1:0),b.w,i,b);
     for(const u of [b.twin+shake,x]){box(u-13,y-3,26,5,'#ffc43e');box(u-9,y-3,18,2,cream)}
     if(shake)for(let j=0;j<5;j++)box(b.twin-24+j*12,y+22+(t-.25)*90+j%2*7,4,4,'#a8886c')
   }
   if(rocky(b)&&i===a.i+1&&!grip()){
     const u=fall(i,clock),hit=.62,warn=fly?struck(i,fly.time):danger();
     if(u<.86){
       const k=u<hit?1:0,q=(u-hit)/(1-hit),bx=x+(k?0:(i%2?1:-1)*q*190),by=k?y-20-380*(1-(u/hit)**2):y-20-90*q+420*q*q,r=17,spin=Math.floor(clock*9)%4;
       box(bx-r-3,by-r+4,2*r+6,2*r-8,ink);box(bx-r+4,by-r-3,2*r-8,2*r+6,ink);
       box(bx-r,by-r+4,2*r,2*r-8,'#8d8197');box(bx-r+4,by-r,2*r-8,2*r,'#8d8197');
       box(bx-r+6,by-r+3,14,8,'#c6bccb');box(bx+[-9,3,5,-7][spin],by+[-2,-6,5,6][spin],7,5,'#5b5068');
       if(k)for(let j=1;j<4;j++)box(bx-9+j*4,by-r-12*j,3,8,'#fff6d080')
     }
     if(warn&&!fly){
       const v=y-62+Math.sin(now*14)*2;
       box(x-14,v-17,28,32,ink);box(x-11,v-14,22,26,'#ff5a45');box(x-3,v-10,6,12,cream);box(x-3,v+5,6,5,cream)
     }
   }
 }
 function tide(yp){
   const a=run;if(a.tide==null||a.first||a.i<4)return;
   const y=yp(a.tide)+18;if(y>H+40)return;
   // Low cloud: a thin crest marks the danger line, with a light haze under it.
   const g=c.createLinearGradient(0,y,0,H);g.addColorStop(0,'#d7f0fa70');g.addColorStop(1,'#6fa3bd90');
   c.fillStyle=g;c.fillRect(-W/2,y,W,H-y+10);
   for(let u=-W/2;u<W/2;u+=6){const v=Math.round((Math.sin(u*.045+now*1.4)*5+Math.sin(u*.11-now*.9)*3)/2)*2;box(u,y+v-3,6,3,'#ffffffe0');box(u,y+v,6,4,'#cfeaf5b0')}
 }
 const lost=(a,k=course(a))=>Math.min(3,save.losses?.[k]||0);
 return {on,tune,plan,build,ease,swing,struck,danger,hidden,here,blind,auto,trap,limit,tick,landed,hint,reason,level,fade,under,veil,draw,tide,lost}
})();
