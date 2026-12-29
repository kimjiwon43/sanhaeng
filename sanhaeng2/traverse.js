'use strict';
const Traverse=(()=>{
 const R=RangeEngine,T=Relay.say;
 const names=['태백산|Taebaek|太白山','오대산|Odae|五台山','속리산|Songni|俗离山','내장산|Naejang|内藏山','금강산|Geumgang|金刚山'];
 const zones=[
  ['눈꽃 숲|Frost forest|雪林','빙하 길|Ice trail|冰道','눈사태 고개|Avalanche pass|雪崩岭','설원의 끝|Snow crown|雪冠'],
  ['전나무 숲|Fir woods|冷杉林','계곡 산사|Forest temple|山寺','흔들리는 숲|Swaying grove|摇曳林','나무의 바다|Sea of trees|林海'],
  ['돌기둥|Stone pillars|石柱','밧줄 절벽|Rope cliff|绳崖','낙석 지대|Rockfall|落石区','바위 왕관|Stone crown|石冠'],
  ['붉은 호수|Red lake|红湖','낙엽길|Leaf trail|落叶径','돌풍 계곡|Gust valley|风谷','단풍 능선|Maple crest|枫岭'],
  ['폭포 아래|Lower falls|瀑布下','수정 동굴|Crystal cave|水晶洞','구름다리|Cloud bridge|云桥','별빛 폭포|Star falls|星瀑']
 ];
 const paths=['첫 발자국|First steps|初行','솔바람|Pine breeze|松风','동물의 길|Wild tracks|兽径','안개 너머|Beyond mist|穿雾','별의 길|Starlight|星光','맞바람|Headwind|逆风','비밀 고개|Secret pass|秘岭','거센 물결|Surge|激流','깊은 밤|Midnight|深夜','마지막 봉우리|Last summit|终峰'];
 const guide=[
  '미끄러지는 화살표가 발판 위에 올 때 탭|Tap as the sliding arrow crosses the ledge|箭头滑到踏板上时点击',
  '통나무가 고정된 화살표 아래에 오면 탭|Tap when the log passes under the arrow|木头移到箭头下方时点击',
  '길게 눌러 매달리고 초록일 때 놓기|Hold to swing, release on green|按住荡绳，变绿松手',
  '길게 눌러 활강하고 발판 위에서 놓기|Hold to glide, release over the ledge|按住滑翔，到踏板上方松手',
  '탭으로 솟구친 뒤 초록일 때 다시 탭|Tap to rise, tap again on green|点击跃起，变绿再点一次'
 ];
 const tasks=[
 '정밀 착지 3연속|3 precise in a row|连续精准3次','별 5개|5 stars|5颗星','동물 6마리|6 rescues|救援6次','실수 10회 이하|10 misses or less|失误≤10','별 15개|15 stars|15颗星',
 '정밀 착지 6연속|6 precise in a row|连续精准6次','동물 3마리|3 rescues|救援3次','정밀 착지 8연속|8 precise in a row|连续精准8次','별 10개|10 stars|10颗星','실수 12회 이하|12 misses or less|失误≤12'];
 function medal(a){
   return [a.best>=3,a.stars>=5,a.friends>=6,a.miss<=10,a.stars>=15,a.best>=6,a.friends>=3,a.best>=8,a.stars>=10,a.miss<=12][a.r]
 }
 // How clean the climb was. Returning to a camp keeps it from an A.
 const rank=a=>a.returns?a.returns>1?0:1:a.saved?1:a.miss<=3?3:a.miss<=10?2:1;
 const local=s=>T(...s.split('|'));
 const title=()=>T('다섯 산 종주','Five Ranges','五山穿越');
 const profile=()=>save.traverse??={trips:{},best:{},last:0};
 const count=k=>Array.from({length:10},(_,j)=>!!profile().best[k*10+j]).filter(Boolean).length;
 const total=()=>names.reduce((n,_,i)=>n+count(i),0);
 const link=()=>btn(title(),'rangeHub');
 const format=s=>(s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
 // What a stretch asks for, shown as a banner once and as the hint line throughout.
 const turns={
  fast:['빠른 박자|Quick tempo|快节奏','평소보다 빨라요|Faster than usual|比平时更快'],
  float:['떠다니는 발판|Drifting ledges|漂浮踏板','발판도 함께 움직여요|The ledge moves too|踏板也在移动'],
  veil:['구름 속 발판|Hidden ledges|云中踏板','발판 자리를 기억해요|Remember the ledge|记住踏板位置'],
  chase:['한 번에 통과|One pass only|一次通过','첫 기회에 뛰어요|Go on the first pass|第一次机会就跳'],
  slim:['좁은 발판|Slim ledges|窄踏板','한가운데를 노려요|Aim for the middle|瞄准正中央'],
  decoy:['가짜 발판|False ledges|假踏板','흔들리는 쪽이 가짜예요|The trembling one is false|会抖动的是假的'],
  feint:['속임수 박자|Feint|虚晃节奏','멈칫한 다음 빨라져요|It stalls, then snaps|停顿后突然加速'],
  pulse:['숨 쉬는 발판|Breathing ledges|呼吸踏板','커졌을 때 내려요|Land while it is wide|变宽时着陆'],
  gale:['변덕스러운 바람|Uneven wind|变幻的风','빨라졌다 느려져요|It speeds up and slows|忽快忽慢']
 };
 // From trail 4 the marker stays one colour, so the hint must not mention green.
 const steady=[,,'길게 눌러 매달리고 발판 위에서 놓기|Hold to swing, release over the ledge|按住荡绳，到踏板上方松手',,'탭으로 솟구친 뒤 발판 위에서 다시 탭|Tap to rise, tap again over the ledge|点击跃起，到踏板上方再点'];
 const how=()=>g?.a?.r>=3&&g.a.edition>=51&&steady[k]||guide[k];
 const tip=()=>{const b=g?.next?.();return b?.twist&&g.has(b.twist)?turns[b.twist][1]:how()};
 // Green gives the answer away. After the first three trails the marker keeps one colour.
 const plain=()=>g.a.edition>=51&&(g.a.r>=3||g.has('veil'));
 const covered=()=>{if(!g.has('veil')||g.state==='fall')return false;if(g.state==='flight')return g.f/g.duration()<.7;
   if(k>=2&&g.state==='ready')return false;const u=g.t;return k===1?u%1.7>.75:u>.55};
 let k=0,g=null,input=null,restAt=-9,banner='',until=0,stamp=false,award=false;
 const busy=()=>mode==='rangePlay';
 const step=143,world=i=>-i*step;
 const active=()=>mode.startsWith('range');
 const card=(s,id,flag=false)=>btn(s,id,flag);
 function message(s,sec=.85){banner=s;until=now+sec}
 function screen(name){
   if(name==='rangePass'&&mode!=='rangePass')Metrics.log('pass_view',{from:mode});
   mode=name;ui.dataset.mode=name;aim=queue=input=null;fly=null;
   const d=profile();
   if(name==='rangeHub'){
     k=d.last;
     ui.innerHTML=panel(title()+'　'+total()+'/50',T('퍼즐 없는 산행 · 산마다 10개 코스','No puzzles · 10 trails per range','纯登山 · 每座山10条路线'),
       ...names.map((n,i)=>card((count(i)===10?'★ ':'')+local(n)+'　'+count(i)+'/10<small>'+local(zones[i][0])+'　'+(d.trips[i]?T('이어서','Resume','继续')+' '+d.trips[i].i+'/96':local(zones[i][3]))+'</small>','rangeK'+i,i===k)),
       total()===50?card(T('종주 기념식','Celebration','庆典'),'rangeEnd',true):'',Outfit.link(),card(T('홈','Home','首页'),'home'));
     names.forEach((_,i)=>{
       const button=ui.querySelector('[data-id="rangeK'+i+'"]');
       const label=document.createElement('span');
       label.innerHTML=button.innerHTML;button.classList.add('panorama');
       button.replaceChildren(RangeArt.postcard(i),label)
     })
   }else if(name==='rangeList'){
     const trip=d.trips[k],done=count(k);
     ui.innerHTML=panel(local(names[k]),'',
       '<div class="rgHead"><p>'+local(guide[k])+'<small>'+T('화면 또는 스페이스 · 24칸마다 쉼터','Tap or Space · Camp every 24','点击或空格 · 每24步休息')+'</small></p></div>',
       trip?card(T('이어 오르기','Resume','继续')+' '+(trip.r+1)+' · '+trip.i+'/96','rangeResume',true):'',
       '<section class="rgTrails">'+paths.map((n,i)=>{
         const best=d.best[k*10+i];
         return '<button data-id="rangeR'+i+'" '+(i>done&&!Pass.reviewing||trip?'disabled':'')+' class="'+(i===done&&!trip?'gold':'')+'">'+(i+1)+' '+local(n)+'<span class="rgGrade">'+'▲'.repeat(1+Math.floor(i/2))+'</span><small>'+(best?(best.medal?'★ ':'✓ ')+(best.rank!=null?'<b class="rk rk'+best.rank+'">'+letters[best.rank]+'</b> ':'')+best.score+(best.seals?' ◆'+best.seals:''):Pass.locked(k,i)?'🔒 '+T('도토리 ','Acorns ','橡果 ')+Pass.price(i):i>done&&!Pass.reviewing?'—':local(tasks[i]))+'</small></button>'
       }).join('')+'</section>',trip?card(T('코스 다시 선택','Change trail','更换路线'),'rangeDiscard'):'',card(title(),'rangeHub'));
     ui.querySelector('.panel>p').remove();ui.querySelector('.rgHead').prepend(RangeArt.postcard(k,true))
   }else if(name==='rangePass'){
     ui.innerHTML=Pass.view(local(names[k]))
   }else if(name==='rangeDiscard'){
     ui.innerHTML=panel(T('코스를 포기할까요?','Leave this trail?','放弃路线？'),local(names[k])+' · '+d.trips[k].i+'/96',card(T('취소','Cancel','取消'),'rangeList',true),card(T('이 코스 진행만 삭제','Discard current progress','仅删除当前路线进度'),'rangeErase'))
   }else if(name==='rangePlay'){
     const a=g.a;
     ui.innerHTML='<div id="bar"><div class="tag">'+local(names[k])+' · '+(a.r+1)+'</div><div class="hud">'+local(zones[k][Math.floor(a.i/24)])+' '+a.i+'/96<progress value="'+a.i+'" max="96"></progress></div><button data-id="rangePause" aria-label="'+T('일시정지','Pause','暂停')+'">Ⅱ</button></div><div id="foot"><span class="tag">'+local(tip())+'</span></div><aside class="hikeGuide"><b>'+local(paths[a.r])+'　'+a.i+'/96</b><ol>'+zones[k].map((z,j)=>'<li class="'+(a.i>=j*24+24?'past':a.i>=j*24?'next':'')+'">'+local(z)+'<b>'+(j*24+24)+'</b></li>').reverse().join('')+'</ol><div>'+(medal(a)?'★ ':'☆ ')+local(tasks[a.r])+'</div></aside>';
   }else if(name==='rangePause'){
     ui.innerHTML=panel(local(names[k])+' · '+g.a.i+'/96',local(how())+'<small>'+T('맞으면 체력 −1 · 떨어지면 안전줄 −1, 없으면 체력 −1','Hit: health −1 · Fall: rope −1, or health −1 without one','被砸中 −1 体力 · 坠落 −1 安全绳，没有则 −1 体力')+'</small>'+(g.hard?'<small>'+T('해가 지면 체력 −1 · 정중앙 착지와 도토리가 시간을 늘려요','Nightfall costs a heart · perfect landings and acorns add time','天黑 −1 体力 · 精准着陆和橡果可延长时间')+'</small>':'')+'<small>'+T('공중 고리에서 한 번 더 탭 · 3개마다 안전줄 +1','Tap in a ring · 3 earn a rope','空中点圆环 · 每3个获得安全绳')+'</small><small>'+T('깃발 양끝에서 도전 · 6번 중 4번 성공하면 광석 +2','Flag edges start a trial · 4 of 6 earn 2 ore','旗台两侧挑战 · 六次中四次得2矿石')+'</small><small>'+T('별은 가장자리, 동물은 중앙 착지','Land on the edge for stars, center for friends','边缘摘星，中央救援')+'</small>',card(T('계속 오르기','Resume','继续'),'rangeResume',true),row(card(save.sound?'♫ ON':'♫ OFF','rangeSound'),card(title(),'rangeHub')),card('홈','home'))
   }else if(name==='rangeSpent'){
     ui.innerHTML=panel(T('체력을 다 썼어요','Out of health','体力用尽了'),local(names[k])+' · '+g.a.i+'/96<small>'+T('마지막 쉼터','Last camp','上一个营地')+' '+g.a.camped.i+'/96</small>'+Ads.note(),
       Ads.button('rangeRevive',T('광고 보고 이어 오르기','Watch an ad, climb on','看广告继续攀登')+'<small>'+(g.a.saved?'♥ 3 · '+T('안전줄 +2','Ropes +2','安全绳 +2'):'♥ 3')+'</small>',false),
       card(T('쉼터로 돌아가기','Back to camp','返回营地'),'rangeCampBack',!Ads.can(false)))
   }else if(name==='rangeCamp'){
     ui.innerHTML=panel(T('능선 쉼터','Trail camp','山脊营地')+' · '+g.a.i+'/96',local(zones[k][Math.floor(g.a.i/24)])+'<br>'+(medal(g.a)?'★ ':'☆ ')+local(tasks[g.a.r])+'<small>'+T('다음 쉼터까지 한 가지 효과를 골라요.','Pick a perk until the next camp.','选择到下个营地前的增益。')+'</small>',
       card(T('등산화 · 착지 범위 +6','Boots · Landing +6','登山鞋 · 着陆 +6'),'rangeP1',true),
       card(T('솔잎차 · 움직임 15% 느리게','Tea · Motion −15%','松针茶 · 减速15%'),'rangeP2'),
       g.hard?card(T('등불 · 해 지는 시간 +25%','Lantern · Daylight +25%','灯笼 · 日照 +25%'),'rangeP3'):card(T('가벼운 짐 · 착지마다 +25점','Light pack · +25 per jump','轻装 · 每步 +25分'),'rangeP3'),card(title(),'rangeHub'))
   }else if(name==='rangeWin'){
     const a=g.a;
     ui.innerHTML=panel(local(names[k])+' · '+T('완등!','Summit!','登顶！'),local(paths[a.r])+'　'+format(a.time)+(a.edition>=53?seal(rank(a),a.score):'<span class="winScore">'+a.score.toLocaleString('en-US')+'<i>pt</i></span>')+'<span class="winMark'+(medal(a)?' got':'')+'">'+(medal(a)?'★ ':'☆ ')+local(tasks[a.r])+'</span><span class="trailStats"><b>★ '+a.stars+'</b><b>♥ '+a.friends+'</b><b>◎ '+(a.rings||0)+'</b><b>◆ '+(a.seals||0)+'/4</b></span><small>'+(a.levelUp?'Lv.'+Outfit.level()+' ↑ · ':'')+T('최고 연속','Best streak','最高连击')+' '+a.best+' · '+T('실수','Misses','失误')+' '+a.miss+(stamp||award||a.sGift?' · '+T('도토리','Acorns','橡果')+' +'+((stamp?20:0)+(award?10:0)+(a.sGift||0)):'')+'</small>'+(a.gain?Ads.note():''),
       total()===50?card(T('종주 기념식','Celebration','庆典'),'rangeEnd',true):a.r<9?card(T('다음 코스','Next trail','下一条')+' · '+local(paths[a.r+1]),'rangeR'+(a.r+1),true):card(title(),'rangeHub',true),a.gain?Ads.button('rangeGift',T('광고 보고 도토리 3배 받기','Watch an ad for triple acorns','看广告领取3倍橡果')+'<small>+'+a.gain+' → +'+3*a.gain+'</small>',false):'',Outfit.link(),row(card(T('코스 목록','Trail list','路线列表'),'rangeList'),card('홈','home')))
   }else if(name==='rangeEnd'){
     ui.innerHTML=panel('▲ ▲ ▲ ▲ ▲',T('다섯 산의 길을 모두 이었어요.','All five ranges are connected.','五山之路已连通。')+'<br>50/50 · 4,800 '+T('구간','steps','段')+'<small>'+names.map(local).join(' · ')+'<br>★ '+Object.values(d.best).filter(v=>v.medal).length+'/50　'+T('최고 기록 합계','Best times','最佳总时间')+' '+format(Object.values(d.best).reduce((n,v)=>n+v.time,0))+'</small>',card(title(),'rangeHub',true),card('홈','home'))
   }
 }
 function start(r){
   const d=profile();if(d.trips[k]||r>count(k)&&!Pass.reviewing||r<0||r>=10)return;
   if(Pass.locked(k,r)){Pass.ask(k,r);screen('rangePass');return}
   if(!Hearts.spend())return;
   const a=d.trips[k]=R.fresh(k,r);Outfit.apply(a);a.perks=Heroes.power();a.guard=a.perks.shield||0;a.hp+=a.perks.hp||0;a.legend=save.legend||'';store();Metrics.range('start',d.trips[k]);resume()
 }
 function resume(){
   Ads.clear();
   // Only where an ad is ready; everywhere else the climb returns to camp for free as before.
   banner='';g=R.create(profile().trips[k],{spent:a=>(a.saved||0)<2&&Ads.can(false)});RangeFx.reset();screen(g.state==='spent'?'rangeSpent':g.a.camp?'rangeCamp':'rangePlay');
   if(busy()&&g.a.i%24===0)RangeFx.heading(local(zones[k][g.a.i/24]),g.hard?T('해 지기 전에 쉼터까지','Reach camp before dark','天黑前赶到营地'):local(names[k])+' · '+local(paths[g.a.r])+' · '+(g.a.i/24+1)+'/4')
 }
 // Rules stay in the engine. Compare its state before and after to add feedback.
 function lifted(was){if(was!=='flight'&&g.state==='flight')RangeFx.launch(k,g.from,world(g.a.i))}
 function act(id){
   Ads.clear();
   if(id==='rangeHub'||id==='rangeList'||id==='rangeDiscard'||id==='rangePass')screen(id);
   else if(id==='rangeOpen'&&mode==='rangePass'){const r=Pass.buy();if(r>=0)start(r)}
   else if(/^rangeK[0-4]$/.test(id)){k=Number(id.at(-1));profile().last=k;store();screen('rangeList')}
   else if(/^rangeR[0-9]$/.test(id))start(Number(id.at(-1)));
   else if(id==='rangeResume')resume();
   else if(id==='rangeRevive'&&mode==='rangeSpent'){
     const it=g;
     Ads.watch(()=>{if(g===it&&mode==='rangeSpent')screen('rangeSpent')},()=>{
       if(g!==it||it.state!=='spent')return;
       it.revive();store();ping(76,.2);ping(83,.3,.05,.1);if(mode==='rangeSpent'){screen('rangePlay');RangeFx.heading(T('다시 힘을 냈어요','Back on your feet','重新振作'),it.a.i+'/96 · ♥ 3')}},false)
   }
   else if(id==='rangeCampBack'&&mode==='rangeSpent'){g.camp();rest()}
   else if(id==='rangeGift'&&mode==='rangeWin'){
     const a=g.a,show=()=>{if(g.a===a&&mode==='rangeWin')screen('rangeWin')};
     Ads.watch(show,()=>{save.nuts+=2*a.gain;a.gain=0;store();ping(88,.2);ping(95,.2,.04,.06);show()},false)
   }
   else if(id==='rangeErase'&&mode==='rangeDiscard'){Metrics.range('quit',profile().trips[k],{ledge:profile().trips[k].i});delete profile().trips[k];store();screen('rangeList')}
   else if(id==='rangePause')pause();
   else if(id==='rangeSound'){save.sound=!save.sound;store();screen('rangePause')}
   else if(id==='rangeEnd'&&total()===50)screen('rangeEnd');
   else if(/^rangeP[123]$/.test(id)&&mode==='rangeCamp'){
     g.a.perk=Number(id.at(-1));g.a.camp=false;if(g.hard){delete g.a.sun;delete g.a.dayMax} // the lantern changes the day's length
store();resume()
   }
 }
 function rest(){input=null;ping(53,.4);screen('rangePlay');RangeFx.reset();RangeFx.heading(T('쉼터에서 다시','Back at camp','从营地再出发'),g.a.i+'/96 · ♥ 3');store()}
 function pause(){if(busy()){g.reset();store();screen('rangePause')}}
 function back(){
   if(busy())pause();
   else if(Ads.busy());
   else if(mode==='rangeSpent')act('rangeCampBack');
   else if(mode==='rangePause')resume();
   else if(mode==='rangeHub')screens('home');
   else screen(mode==='rangeDiscard'||mode==='rangePass'?'rangeList':'rangeHub');
   return true
 }
 function down(id){
   if(!busy()||input!==null)return;
   unlock();input=id;
   if(g.catchRing()){ping(94,.2);ping(101,.24,.04,.08);return}
   const was=g.state;g.down();lifted(was)
 }
 function up(id,cancel=false){
   if(!busy()||id!==input)return;
   input=null;if(cancel&&g.state==='hold')g.reset();else{const was=g.state;g.up();lifted(was)}
 }
 function tick(dt){
   const a=g.a,seals=a.seals||0,hits=a.detour?.hits,streak=a.streak,ropes=a.ropes,spot=g.end,ledge=g.landing,stars=a.stars,friends=a.friends,rings=a.rings||0,fell=g.state,step0=a.i,sun0=a.sun,guard=a.guard||0,risen=a.risen;
   g.walk(Walk.dir(),dt);
   const event=g.tick(dt);
   if(g.hard&&a.sun<6&&Math.ceil(a.sun)<Math.ceil(sun0))ping(a.sun<3?76:71,.09,.035);
   if(!event)return;
   if(event==='nut'){save.nuts++;ping(88,.2);ping(95,.2,.04,.06);RangeFx.pop(T('도토리','Acorn','橡果')+' +1',g.from,world(a.i)-70,'#ffd98a',15);store();return}
   if(event==='retry'){input=null;restAt=now;if(a.i!==step0){screen('rangePlay');RangeFx.reset();store()}return}
   if(event==='return'||event==='spent')Metrics.range('out',a,{ledge:step0,ad:event==='spent'});
   if(event==='return')return rest();
   if(event==='spent'){Ads.clear();ping(53,.4);RangeFx.reset();store();screen('rangeSpent');return}
   if(g.state==='fall'){
     Metrics.range('fall',a,{ledge:a.i,why:g.reason||event,rope:a.ropes<ropes});
     RangeFx.fall(fell==='flight'?spot:g.from,world(a.i+(fell==='flight'?1:0)));store();ping(42);message(a.risen&&!risen?T('봉황이 일으켜 줬어요 · ♥ 2','The phoenix lifts you · ♥ 2','凤凰救起了你 · ♥ 2'):guard>(a.guard||0)?T('막았어요!','Blocked!','挡住了！'):event==='slide'&&g.has('chase')||event==='late'&&g.has('chase')?T('너무 늦었어요','Too late','太迟了'):event==='slide'?T('눈사태!','Avalanche!','雪崩！'):event==='cone'?T('솔방울! · 체력 −1','Pinecone! · Health −1','松果！ · 体力 −1'):event==='dark'?T('해가 졌어요 · ♥ −1','Night fell · ♥ −1','天黑了 · ♥ −1'):event==='fake'?T('가짜 발판!','False ledge!','假踏板！'):event==='rock'?T('낙석! · 체력 −1','Rockfall! · Health −1','落石！ · 体力 −1'):(a.ropes<ropes?T('안전줄 −1','Rope −1','安全绳 −1'):T('체력 −1','Health −1','体力 −1')),.7);return
   }
  
   restAt=now;
   RangeFx.land(k,g.from+clamp(spot-ledge,-60,60),world(a.i),{precise:a.streak>streak,streak:a.streak,star:a.stars>stars,friend:a.friends>friends,ring:(a.rings||0)>rings,label:T('정중앙','Perfect','完美')});
   if(a.ropes>ropes)RangeFx.pop('◈ +1',g.from,world(a.i)-104,'#8fe9ff',16);
   const f=Outfit.field();
   if(a.perks){if(event==='star')save.nuts+=a.perks.starNut||0;if(a.streak>streak&&a.streak%5===0)save.nuts+=a.perks.streak||0;if(a.i%24===0&&a.i>(a.top||0))save.nuts+=a.perks.camp||0}
   if(event==='star')f.stars++;
   if(event==='friend'){f.friends++;if(a.outfit?.includes('jade'))save.nuts+=2}
   if(event==='ring')f.rings++;
   if(a.i%12===0&&a.i>(a.top||0)){
     a.top=a.i;
     save.wood++;
     if(a.i%24===0)save.ore+=a.outfit?.includes('coal')?3:1;
     if(a.i===96&&a.tools?.pouch){save.wood+=a.tools.pouch;save.ore+=a.tools.pouch}
   }
   ping(68+Math.min(a.streak,10));
   if(event==='friend'||event==='star'){ping(93,.3,.05,.09);message(event==='star'?'★ +200':'♥ +350')}
   if(event==='pass')message(T('고개 통과','Pass crossed','越过山口')+' · '+a.i+'/96');
   if(event==='ring')message('◎ +300 · '+a.rings);
   if(event==='safe')message(T('안전길 · 안전줄','Safe · Rope','安全路线 · 安全绳')+' '+a.ropes+'/'+g.cap);
   if(a.seals>seals){
     if(a.i>(a.paid||0)){a.paid=a.i;save.ore+=2}
     ping(84,.2);ping(91,.3,.045,.12);ping(96,.5,.04,.24);
     message(T('◆ 성공! 광석 +2','◆ Ore +2','◆ 矿石 +2')+' · +800',1.4)
   }else if(a.detour?.hits>hits)ping(80+2*a.detour.hits,.25,.04,.07);
   if(event==='camp'){a.camp=true;screen('rangeCamp')}
   else if(event!=='summit'){
     const b=g.next();if(g.hard&&b.leg===91&&a.i===90)RangeFx.heading(T('마지막 고비','Final push','最后一搏'),local(turns.chase[1]));
     else if(b.twist&&(a.i+1)===b.leg)RangeFx.heading(local(turns[b.twist][0])+(b.extra?' + '+local(turns[b.extra][0]):''),local(turns[b.twist][1]));
     screen('rangePlay')
   }else{
     const d=profile(),id=k*10+a.r,old=d.best[id];
     stamp=!old;
     if(stamp)save.nuts+=20;
     award=medal(a)&&!old?.medal;if(award)save.nuts+=10;
     if(a.edition>=53&&rank(a)===3&&!(old?.rank>=3)){a.sGift=30;save.nuts+=30}
     const more=Math.round(((stamp?20:0)+(award?10:0)+(a.sGift||0)+(a.nuts||0))*(a.perks?.nut||0)/100);save.nuts+=more;
     const lv=Outfit.level();
     d.best[id]={...(a.edition>=53||old?.rank!=null?{rank:Math.max(a.edition>=53?rank(a):0,old?.rank??0)}:{}),seals:Math.max(a.seals||0,old?.seals||0),medal:!!old?.medal||medal(a),score:Math.max(old?.score||0,a.score),time:Math.min(old?.time??Infinity,a.time)};
     a.levelUp=Outfit.level()>lv;
     Metrics.range('win',a,{secs:Math.round(a.time),falls:a.falls,rank:rank(a),again:!stamp});Ads.clear();Ads.played();a.gain=(stamp?20:0)+(award?10:0)+(a.sGift||0)+(a.nuts||0)+more;
     delete d.trips[k];screen('rangeWin');ping(94,.5,.05,.2)
   }
   store()
 }
 // Stats sit just under the DOM bar, whose height depends on notch and layout.
 let barKey='',barEnd=64;
 function statTop(){
   const id=[W,H,S,g.a.i].join();
   if(id!==barKey){barKey=id;barEnd=(ui.querySelector('#bar')?.getBoundingClientRect().bottom||60)/S}
   return Math.max(barEnd+5,H*.108)
 }
 const noteTop=()=>statTop()+(g.hard?50:34);
 function nut(x,y){box(x-7,y-13,14,14,ink);box(x-5,y-7,10,6,'#e08b35');box(x-3,y-2,6,2,'#ffbb44');box(x-6,y-12,12,5,'#8a4d2a');box(x-1,y-15,3,3,ink);box(x-3,y-6,2,3,'#fff087')}
 function manner(a,pace){
   if(g.rain&&Math.abs(g.off-g.rain.x)<24&&g.rain.t>.5&&g.rain.t<g.rain.long)return pace?'walk':'scared';
   if(pace)return Math.abs(g.off)>=g.levels[a.i].width/2-7?'edge':'walk';
   const t=now-restAt;
   if(a.assist&&t<1.4)return 'sad';if(a.streak&&t<.8)return 'proud';
   if(k===0&&g.next().danger&&g.meter().u>1.5)return 'scared';
   return TrailSquirrel.habit(t,a.i)
 }
 // The sun slides along a thin track toward the ridge; it warms, then blinks when little is left.
 function daylight(a,y){
   const q=clamp(a.sun/a.dayMax,0,1),w=232,low=a.sun<6,hue=low?(Math.floor(now*6)%2?'#ff5a45':'#ffb08a'):q<.35?'#ff9a4a':'#ffd34d',x=w/2-w*q;
   box(-w/2-3,y+2,w+6,9,'#0c2036dd');box(-w/2,y+5,w,3,'#33506a');box(x,y+4,w/2-x,5,hue);
   box(x-5,y,10,13,ink);box(x-6,y+2,12,9,ink);box(x-4,y+1,8,11,hue);box(x-5,y+3,10,7,hue);box(x-3,y+3,3,3,'#fff6cf');
   for(let j=0;j<5;j++)box(w/2-1+j*2,y+10-[4,8,11,7,3][j],2,[4,8,11,7,3][j],'#8fb3c8');
   if(low)text(Math.ceil(Math.max(0,a.sun)),-w/2-16,y+13,17,hue)
 }
 function render(){
   const inTrip=['rangePlay','rangeCamp','rangePause','rangeWin','rangeSpent'].includes(mode);
   const a=inTrip?g.a:null;
   const eased=busy()&&g.state==='flight'?Math.min(1,g.f/g.duration()):0;
   RangeArt.scene(k,a?.r||0,Math.min((a?.i||0)+eased*eased*(3-2*eased),(Math.floor((a?.i||0)/24)+1)*24-.001),now,k===0&&busy()&&g.next().danger);
   if(!busy()){
     if(mode==='rangeWin'||mode==='rangeEnd'){
       c.save();c.translate(W/2,H*.8);
       RangeArt.platform(k,0,0,230,{rest:true,i:96},false,now);
       face=1;squirrel(22,-6,77,'cheer',0,now%1);
       drawFriend(c,['hare','tit','bear','fox','owl'][k],-25,-26,48,now,1);
       c.restore();
       RangeFx.sparks();
       for(let j=0;j<66;j++)box(j*73%W,(now*83+j*101)%H,4,8,['#ffcc56','#75fadc','#ff8880'][j%3])
     }
     box(0,0,W,H,'#07193143');return
   }
   const b=g.next(),m=g.meter(),y=H*.724,flight=g.state==='flight',fall=g.state==='fall';
   const u=flight?Math.min(1,g.f/g.duration()):0;
   const cam=step*u*u*(3-2*u),base=y+cam;
   const target=flight?g.landing:m.goal,point=flight?g.end:m.path;
   const dir=b.dir;
   const blend=clamp(m.u/.46,0,1),ease=blend*blend*(3-2*blend);
   const moveX=g.from+(point-g.from)*ease;
   const crouch=k===0?clamp((point-b.x)*.26,-29,29):0;
   const liftHeight=(k===2?43-24*Math.cos(m.offset*.014):k===3?54+53*Math.min(m.u,1):k===4?77*Math.sin(Math.min(2,m.u)*Math.PI/2):0)*ease;
   const [jx,jy]=RangeFx.shake(),sink=RangeFx.dip();
   c.save();c.translate(W/2+Math.round(jx),Math.round(jy));
   box(-W/2-9,-9,W+18,H+18,'#07183714');
   if(a.r===6){
     for(let i=0;i<18;i++){
       const d=i%2?1:-1;
       box(d*(W/2-15-i%5*5),i*47%H,9,32,'#78e5ffb0')
     }
   }
   for(let j=-1;j<=5;j++){
     const l=g.levels[a.i+j];if(!l)continue;
     if(j===1&&covered()){Hazard.veil(a.i,base-step+8);continue}
     const x=j===1?target:l.x,v=base-j*step;
     if(v<-65||v>H+55)continue;
     if(j>=2&&a.r===3&&j>2)continue;
     if(j===1&&k===1){box(x-32,v-105,3,104,ink);box(x+30,v-105,3,104,ink)}
     const wideNow=j===1?l.width*g.swell():l.width;
     if(j===1&&g.decoy()&&!flight&&!fall){
       // The false one shivers every second or so and sheds grit.
       const q=(now*.8)%1,fx=x+g.decoy()+(q<.28?Math.round(Math.sin(now*70)*3):0);
       RangeArt.platform(k,fx,v,wideNow,{...l,fork:false,bonus:false,friend:false,spring:false,danger:false,rest:false},true,now);
       if(q<.45)for(let n=0;n<3;n++)box(fx-14+n*13,v+20+q*46+n%2*7,3,4,'#d9c6a0');
     }
     RangeArt.platform(k,x,j?v:v+sink,wideNow,l,j===1,now)
   }
   const home=g.levels[a.i];
   if(home.nut&&a.eaten!==a.i&&!flight)nut(home.x+home.nut*(home.width/2-14),base+sink-6);
   if(g.rain&&!flight&&!fall)Walk.falling(home.x+g.rain.x,base+sink,Math.min(1,g.rain.t/g.rain.long),Math.max(0,(g.rain.t-g.rain.long)/.3));
   for(let j=2;j<4;j++){const l=g.levels[a.i+j-1];if(l?.nut&&!(j===2&&covered()))nut((j===2?target:l.x)+l.nut*(l.width/2-14),base-(j-1)*step-6)}
   let x=g.from,v=base;
   if(g.has('chase')&&a.assist<g.mercy&&!flight&&!fall){
     const used=clamp(k>=2&&g.state==='ready'?g.idle/g.wait():m.u/g.limit(),0,1);
     box(g.from-34,base+62,68,10,ink);box(g.from-31,base+65,62*(1-used),4,used>.65?'#ff6845':'#ffd762')
   }
   if(g.has('gale')&&!fall)for(let j=0;j<9;j++){const q=((j*131+now*(150+90*Math.sin(now*2.3)))%(W+80))*dir;box(dir*(q*dir-W/2-40),H*.3+j*53%(H*.42),22+j%3*12,2,'#e9fbffa0')}
   if(g.has('fast')&&!fall)for(let j=0;j<8;j++)box(-W/2+8+(j%2)*(W-22),(j*97+now*620)%H,5,34,'#fff0a066');
   if(k===0&&!flight&&!fall){
     x+=crouch;
     if(b.danger&&a.assist<g.mercy){
       const h=clamp(m.u/(2.65+(a.outfit?.includes('snow')?(a.perk===2?.85:1)/b.span:0)),0,1);
       box(-83,base+84,166,10,ink);box(-80,base+86,160*h,6,'#ff7354')
     }
   }
   if(!flight&&!fall&&g.state==='hold'){
     if(k===2){
       x=moveX;v=base-liftHeight;
       c.beginPath();c.moveTo(b.x,base-260);c.lineTo(x,v-18);c.lineWidth=5;c.strokeStyle=ink;c.stroke();c.lineWidth=2;c.strokeStyle='#ffdf74';c.stroke()
     }else{
       x=moveX;v=base-liftHeight;
       box(x-28,v-59,56,7,ink);box(x-25,v-60,50,5,'#ff772e');box(x-9,v-67,18,14,'#ffb742')
     }
   }
   if(!flight&&!fall&&g.state==='boost'){
     x=moveX;v=base-liftHeight;
     for(let i=0;i<8;i++)box(x-10+i*3,v,2,base-v+9*Math.sin(now*9+i),'#97ecff')
   }
   if(!flight&&!fall){
     const ready=g.state==='ready'&&k>=2;
     const shade=m.prize?'#ffec57':m.ok&&!plain()?'#85ffb0':'#ffcb5a';
     if(!ready){
       if(!covered()){box(target-g.radius(),base-step+9,g.radius()*2,5,'#1a334c');box(target-g.radius()+2,base-step+10,g.radius()*2-4,3,'#71ffc4');if(g.decoy()){const f=target+g.decoy();box(f-g.radius(),base-step+9,g.radius()*2,5,'#1a334c');box(f-g.radius()+2,base-step+10,g.radius()*2-4,3,'#71ffc4')}}
       text('▼',point,base-step-43,25,shade);
       for(let n=1;n<9;n++){
         const p=n/9;box(x+(point-x)*p-2,v+(base-step-v)*p-116*p*(1-p),4,4,shade)
       }
     }else if(!covered())text(k===4?'↑ ↑':'↕',target,base-step-54,21,'#ffdf8d');
     if(m.rock&&!ready){box(target-15,base-step-127+95*(m.u%2),30,26,ink);text('!',target,base-step-107+95*(m.u%2),20,'#ff724b')}
   }
   if(b.fork){
     for(const sign of [-1,1])box(target+sign*22+(sign<0?-36:0),base-step+8,36,7,'#ffd357');
     box(target-21,base-step+8,42,7,'#71ffc4')
   }
   if((b.spring||g.wild()&&k===1)&&!fall){
     const radius=flight?34-14*Math.sin(u*Math.PI):23+Math.sin(now*5)*2;
     const midX=k>=2?point:(g.from+point)*.5;
     const midY=base-step*.5-67-liftHeight*.5-24;
     for(let i=0;i<24;i++){
       const r=(g.caught||g.spark&&k===1)?radius*(1+u):radius;
       const angle=i*Math.PI/12+now;
       box(midX+Math.cos(angle)*r-2,midY+Math.sin(angle)*r-2,5,5,(g.caught||g.spark&&k===1)?'#91ffba':'#ffdf55')
     }
     if(!flight&&!g.wild())text(T('점프 중 한 번 더 탭','Tap again in flight','空中再点一次'),0,noteTop()+19,16,'#ffec98')
   }
   if(flight){
     const sx=k>=2?moveX:g.from+crouch;
     x=sx+(g.end-sx)*u;
     v=base-step*u-270*u*(1-u)-liftHeight*(1-u)
   }
   if(fall){v+=g.f*g.f*455;x+=dir*g.f*31}
   const pace=!flight&&!fall&&g.state==='ready'&&g.live?Walk.dir():0;face=pace||dir;
   const standing=!flight&&!fall&&!['hold','boost'].includes(g.state),settle=RangeFx.landing(),[wide,tall]=fall?[1,1]:RangeFx.pose(u,flight);
   if(flight)for(let j=1;j<7;j++){
     // Ribbon that brightens with the precision streak.
     const q=Math.max(0,u-.06-j*.05),sx=k>=2?moveX:g.from+crouch,tx=sx+(g.end-sx)*q,ty=base-step*q-270*q*(1-q)-liftHeight*(1-q),s=9-j;
     box(tx-s/2,ty-24-s/2,s,s,(a.streak>=5?'#ffdc4a':a.streak>=2?'#a9ffd6':'#ffffff')+['c0','96','70','50','34','1e'][j-1])
   }
   if(standing)box(x-20,v+sink-4,40,4,'#1b203a66');
   c.save();c.translate(Math.round(x),Math.round(v-4+(standing?sink:0)));c.scale(wide,tall);
   squirrel(0,0,55,...(flight?airborne({x:g.from,end:g.end},u,a.streak):[fall?'hurt':g.state==='hold'?(k===2?'run':'glide'):g.state==='boost'?'leap':settle<1?'land':manner(a,pace),fall?g.f*2:0,settle]));
   c.restore();
   Legends.follow(a.legend,x-face*50,v-74,face,now,40);
   RangeFx.world(base+world(-a.i));
   if(flight&&g.spark)for(let j=0;j<12;j++){
     const angle=now*4+j*1.57,r=14+j*2;
     box(x+Math.cos(angle)*r,v-26+Math.sin(angle)*r,4,4,j%2?'#fffbd1':'#ffd249')
   }
   if(b.fork||g.wild()){
     const hint=b.fork?T('중앙 안전줄 · 양끝 도전','Center: rope · Edges: trial','中间安全绳 · 两侧挑战'):
       [T('첫 중앙에 탭','First center tap','首次居中点击'),T('공중에서 탭','Tap in flight','空中点击'),
       (g.side()>0?'→ ':'← ')+T('가장자리','Edge','边缘'),T('중앙 지나 놓기','Release past center','过中点松手'),T('두 번째 꾹 유지','Hold 2nd tap','按住第二次')][k]
       +'  ◆ '+(a.detour.hits>=4?'✓ '+a.detour.hits:a.detour.hits+'/4')+' · '+(a.detour.end-a.i);
     box(-146,noteTop(),292,27,'#0c2138ed');text(hint,0,noteTop()+19,15,'#ffe783');
     if(g.wild()&&k===2)text('◆',target+g.side()*27,base-step+32,16,'#ffeb73')
   }else if(now<until&&!b.spring)text(banner,0,noteTop()+22,17,'#fff899');
   if(k===0&&b.danger&&!flight&&!fall&&a.assist<g.mercy){
     text(T('눈사태','Avalanche','雪崩'),0,base+78,15,'#ffd0a8');
     for(let j=0;j<24;j++){
       // Snow creeps along both sides only; the trail and the hiker stay clear.
       const q=clamp(m.u/(2.65+(a.outfit?.includes('snow')?(a.perk===2?.85:1)/b.span:0)),0,1),s=j%2?1:-1,n=j>>1,w=s*(W/2-4-n*7),h=H-(150-n*12)*q+Math.sin(j+now*4)*4;
       if(h<H){box(w-5,h,10,H-h,'#b1daebd0');box(w-5,h,10,5,'#ffffff')}
     }
   }
   RangeFx.overlay();
   const top=statTop();
   const cells=[...(a.hp!=null?[[a.hp>3?'♥ × '+a.hp:'♥ '.repeat(a.hp).trim()||'–','#ff6f6f',62]]:[]),['★ '+a.stars,'#ffdc4a',52],[T('친구 ','Pal ','友 ')+a.friends,'#ffb7c0',58],['◈ '+a.ropes+'/'+g.cap,'#8fe9ff',62],['×'+a.streak,a.streak>=5?'#ffdc4a':a.streak>=2?'#a9ffd6':'#b9c7d8',46],[a.score.toLocaleString('en-US'),'#fff6d8',78]];
   let left=-cells.reduce((n,v)=>n+v[2]+4,-4)/2;
   for(const [label,color,wide] of cells){
     box(left+2,top,wide-4,26,'#0c2036dd');box(left,top+2,wide,22,'#0c2036dd');box(left+4,top+23,wide-8,2,color);
     text(label,left+wide/2,top+18,14,color,0);left+=wide+4
   }
   if(g.hard)daylight(a,top+30);
   c.restore()
 }
 return {walking:()=>busy()&&!!g?.live,statTop,active,busy,screen,link,act,back,tick,pause,down,up,render,get game(){return g}}
})();
