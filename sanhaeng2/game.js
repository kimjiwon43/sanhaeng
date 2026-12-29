'use strict';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),ui=document.querySelector('#ui'),bg=new Image();
bg.src='ridges.png';
let homeAt=0,bus=null;
let queue=null,W,H,S,mode='home',now=0,clock=0,run,aim,fly,toast=0,face=1,ac,beat=0,seq=0;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),key=location.search==='?qa'?'san2.qa':'san2.bukhan.1';
let save={nuts:0,hut:0,wins:0,best:0,bird:false,sound:true,flags:[],records:[]};
let volatile=false, recovered=false, lastGood=null;
function checkProfile(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('profile');
 for(const field of ['flags','records','slots','receipts']){
   if(data[field]!=null&&!Array.isArray(data[field]))throw Error(field)
 }
 for(const field of ['nuts','hut','wins','best']){
   if(data[field]!=null&&!Number.isFinite(data[field]))throw Error(field)
 }
 if(data.ranks!=null&&(typeof data.ranks!=='object'||Object.values(data.ranks).some(v=>!Number.isInteger(v)||v<0||v>3)))throw Error('ranks');
 if(data.heat!=null&&(typeof data.heat!=='object'||Object.values(data.heat).some(v=>!Number.isInteger(v)||v<0||v>3)))throw Error('heat');
 if(data.tour!=null&&!Tour.valid(data.tour)||data.trip?.run?.tour!=null&&!Tour.valid(data.trip.run.tour))throw Error('tour');
 if(data.outfit!=null&&!Outfit.validate(data.outfit))throw Error('outfit');
 if(data.hearts!=null&&!Hearts.valid(data.hearts))throw Error('hearts');
 if(!Legends.valid(data))throw Error('legends');
 if(data.trails!=null&&!Pass.valid(data.trails))throw Error('trails');
 if(data.gear!=null&&(typeof data.gear!=='object'||Object.values(data.gear).some(v=>!Number.isInteger(v)||v<0||v>3))||data.gearOff!=null&&!Array.isArray(data.gearOff))throw Error('gear');
 if(data.traverse){
   const d=data.traverse;
   if(!Number.isInteger(d.last)||d.last<0||d.last>4||!d.trips||typeof d.trips!=='object'||!d.best||typeof d.best!=='object')throw Error('ranges');
   for(const [id,v] of Object.entries(d.trips)){
     if(!v||String(v.k)!==id||!Number.isInteger(v.k)||v.k<0||v.k>4||
        !Number.isInteger(v.r)||v.r<0||v.r>9||!Number.isInteger(v.i)||v.i<0||v.i>=96||
        !Number.isFinite(v.score)||!Number.isFinite(v.time)||
        v.sun!==undefined&&!(Number.isFinite(v.sun)&&Number.isFinite(v.dayMax)&&v.dayMax>0)||
        v.hp!==undefined&&!(Number.isInteger(v.hp)&&v.hp>=0&&v.hp<=6)||
        v.camped!==undefined&&!(Number.isInteger(v.camped?.i)&&v.camped.i>=0&&v.camped.i<=v.i&&Number.isFinite(v.camped.score)))throw Error('range save')
   }
 }
 const t=data.trip,r=t?.run;
 if(t&&(!['play','path','power','rest','camp','explore','boss','spent'].includes(t.mode)||
    !Number.isFinite(t.clock)||!Number.isInteger(r?.i)||!Array.isArray(r.levels)||
    !r.levels[r.i]||!r.levels.every(l=>l&&Number.isFinite(l.x))||
    (t.mode==='play'&&!r.levels[r.i+1])))throw Error('trip')
}
function readProfile(raw){
 const data=JSON.parse(raw);checkProfile(data);
 Object.assign(save,data);
 lastGood=raw
}
try{
 const raw=localStorage.getItem(key);
 if(raw!==null)readProfile(raw)
}catch{
 try{readProfile(localStorage.getItem(key+'.backup'));recovered=true}
 catch{volatile=true}
}
// The web demo locks the harder range trails only for players who start in it. Anyone who already had a save keeps everything.
if(document.documentElement?.dataset?.demo!==undefined&&!save.from)save.from=lastGood===null&&!volatile?'demo':'full';
Village.init();
if(save.seorakWins>0||save.trip?.run?.seorak&&save.trip.run.i>3)save.liftLearned=true;
if(typeof Skin!=="undefined")Skin.init();
Walk.init();
if(typeof Locale!=="undefined")Locale.init();
function storageNotice(){
 const notice=document.getElementById?.('storage');
 if(!notice)return;
 notice.hidden=!volatile&&!recovered;
 notice.textContent=Locale.tr(volatile?'저장할 수 없어요 · 저장 공간을 확인하세요':'이전 저장 기록을 복구했어요')
}
function store(){
 if(Transfer.sealed)return;
 try{
   const next=JSON.stringify(save);
   if(lastGood&&lastGood!==next){
     try{localStorage.setItem(key+'.backup',lastGood)}catch{}
   }
   localStorage.setItem(key,next);lastGood=next;volatile=false
 }catch{volatile=true}
 storageNotice()
}
function resize(){
 const w=innerWidth||400,h=innerHeight||670; // a store's frame can start at size 0
 S=Math.min(w/400,h/670);W=Math.round(w/S);H=Math.round(h/S);
 canvas.width=W;canvas.height=H;c.imageSmoothingEnabled=false;
 aim=null;queue=null;
}
resize();addEventListener('resize',resize);
function unlock(){try{
 if(!ac){
   // One limiter for every voice keeps stacked chimes from clipping.
   ac=new (window.AudioContext||window.webkitAudioContext)();
   bus=ac.createDynamicsCompressor();bus.threshold.value=-14;bus.ratio.value=6;bus.attack.value=.004;bus.release.value=.16;
   const gain=ac.createGain();gain.gain.value=2.6;bus.connect(gain).connect(ac.destination);Settings.wire(ac,bus)
 }
 if(ac.state==='suspended'&&!Ads.quiet)ac.resume()}catch{}}
function ping(n,d=.22,v=.055,delay=0){
 if(!ac||!save.sound||Ads.quiet)return;
 if(playing){Settings.pluck(ac,n,d,v,ac.currentTime+delay);return}
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
 o.type='triangle';o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(Settings.sfx);o.start(t);o.stop(t+d+.01)
}
// Notes sent while the band plays use the plucked voice and the music volume.
let playing=false;
function music(){playing=true;try{score()}finally{playing=false}}
function score(){
 if(now<beat||!ac||!save.sound||Ads.quiet||Intro.active())return;
 if(mode==='rangePause')return;
 if(mode==='rangePlay'){
   const game=Traverse.game,{k,i}=game.a;
   const notes=[
     [79,0,86,0,83,81,0,0,76,0,79,0,74,0,0,0],
     [72,76,0,79,0,74,76,0,69,72,74,0,67,0,0,0],
     [69,0,72,76,0,79,76,0,74,0,69,72,0,67,0,0],
     [76,79,81,0,84,0,83,79,76,0,74,0,72,0,0,0],
     [74,0,81,86,0,83,81,0,78,79,0,74,0,69,0,0]
   ][k];
   beat=now+[.49,.54,.38,.45,.41][k]*(game.wild()?.83:1);
   const j=seq++%16,shift=[0,2,-3,5][Math.floor(i/24)]||0;
   if(j%4===0)ping(notes[0]-24+shift+(j===8?7:0),1,.022);
   if(notes[j]&&(seq%64<48||game.wild())){ping(notes[j]+shift,.6,.017);ping(notes[j]+shift,.9,.006,.26);ping(notes[j]+shift,1,.003,.52)}
   if(j%8===0)for(const n of [7,16])ping(notes[0]-12+shift+(j?5:0)+n-12,2.4,.0065);
   return
 }
 beat=now+(mode==='play'?.36:.49);
 const i=seq++%16,root=mode==='play'&&run.night?-5:mode==='play'&&run.i>=24?5:0;
 if(i%4===0)ping([48,45,41,43][i/4]+root,1,.032);
 const note=(mode==='town'?[76,79,84,0,83,79,76,0,74,76,79,0,72,0,0,0]:mode==='play'&&run.wol?[69,74,76,81,0,79,76,0,72,76,79,84,0,81,79,0]:mode==='play'&&run.jiri?[67,71,74,78,79,0,74,0,71,74,76,79,83,79,0,0]:mode==='play'&&run.halla?[76,0,79,81,83,81,79,0,74,76,0,79,74,72,0,0]:mode==='play'&&run.seorak?[69,72,76,79,0,76,74,0,69,74,77,81,79,0,76,0]:[72,76,79,0,81,79,76,0,72,74,76,79,74,0,67,0])[i];if(note)ping(note+root,.51,.019)
}
const btn=(label,id,g=false)=>'<button data-id="'+id+'" class="'+(g?'gold':'')+'">'+label+'</button>';
const row=(...b)=>'<div class=row>'+b.join('')+'</div>';
const touch=()=>Settings.touch();
// A first climb teaches one thing at a time. It ends at the summit, before any side mode appears.
const fresh=()=>location.search!=='?qa'&&!save.wins&&!save.guided&&!Object.keys({...save.traverse?.trips,...save.traverse?.best}).length&&!Object.keys(save.lantern?.best||{}).length&&!Pass.reviewing;
const toughness=(a=run)=>a?.tough||0;
const sound=()=>btn(save.sound?'소리 켬':'소리 끔','sound');
const bar=(l,r)=>'<div id=bar>'+l+r+'</div>';
const tag=s=>'<div class=tag>'+s+'</div>';
const panel=(title,text,...buttons)=>'<div class=panel><h2>'+title+'</h2><p>'+text+'</p>'+buttons.join('')+'</div>';
const cost=[18,40,70],names=['숲속 야영지','다람쥐 산장','도토리 카페','별빛 전망대'];
const info=['작은 산장을 짓고 매번 안전줄 1개 추가','카페를 열고 출발 체력 1칸 추가','전망대를 세워 완등 보너스 +10','마을을 모두 완성했어요'];
const topStep=(a=run)=>a?Ridge.base(a)+(a.ridge?18:0):36;
const height=(i,a=run)=>{const k=course(a),lo=[120,230,750,420,100][k];return Math.round(lo+([836,1708,1947,1915,809][k]-lo)*i/topStep(a))};
const lift=(i=run.i)=>run.seorak&&([3,9,13,21,29,37].includes(fold(i))||Ridge.gate(run,i));
const badges=[['북한산','속공',20],['설악산','금빛 도약',6],['한라산','감귤',7],['지리산','벌꿀',10],['월출산','풍경종',10]];
const course=a=>a.wol?4:a.jiri?3:a.halla?2:a.seorak?1:0;
function badgeLine(i,n){
 const [name,task,max]=badges[i],stars=[.3,.65,1].filter(x=>n>=Math.ceil(max*x)).length;
 return name+' '+task+' '+n+'/'+max+' '+ '★'.repeat(stars)+'☆'.repeat(3-stars)
}
const bell=b=>b.x>0?-32:32;
const rescuePads={5:'hare',13:'tit',26:'fox'};
function rescueAt(i){
 if(!run?.patrol||!rescuePads[i])return null;
 const b=run.levels[i];if(!b)return null;
 return {id:rescuePads[i],offset:(b.x>0?-1:1)*(b.w/2-12),radius:13+(run.outfit?.includes('moss')?9:0)+Math.min(3,run.bond||0)}
}
// Rest stops every 18 ledges of a long hike. Hikes saved before build 59 have no `long` and keep their old length.
const rest=(i,a=run)=>!!a?.long&&i>24&&(i-24)%18===0&&i<(a.ridge?Ridge.base(a):topStep(a));
// Rings, lifts, groves and bells repeat stage by stage above ledge 42.
const fold=(i,a=run)=>!a?.long||i<=42?i:i>=Ridge.base(a)?999:25+(i-25)%18;
const stage=(i,a=run)=>a?.long&&i>=42?Math.floor((i-24)/18):0;
const LONG=90; // extra ledges on a mountain hike; 54 until build 64
const ledges=k=>[36,42,45,48,39][k]+LONG+18;
const tall=[['대동문 성벽길','동장대 능선','용암문 능선','만경대 암릉','백운봉암문','백운대 암릉'],['수렴동 계곡','쌍룡폭포','봉정암 길','소청봉 능선','중청봉 바람길','대청봉'],['속밭 삼나무숲','사라오름 숲','진달래밭','삼각봉 능선','왕관릉','백록담 능선'],['세석평전','촛대봉','연하봉 능선','장터목','제석봉 고사목길','통천문','천왕봉'],['사자봉 능선','바람폭포 길','광암터','매봉 바윗길','통천문 바위굴','천황봉']];
const stages=[['용암문 능선','만경대 암릉','백운봉암문','백운대 암릉'],['봉정암 길','소청봉 능선','중청봉 바람길','대청봉'],['사라오름 숲','진달래밭','삼각봉 능선','백록담 능선'],['장터목','제석봉 고사목길','통천문','천왕봉'],['사자봉 능선','매봉 바윗길','통천문 바위굴','천황봉']];
const zone=i=>run.long&&i>=24?(n=>n[Math.min(n.length-1,Math.floor((i-24)/18))])((run.long>54?tall:stages)[course(run)]):run.wol?(i<12?'영암 들녘':i<25?'구름다리':'천황봉'):run.jiri?(i<12?'지리산 계곡':i<30?'장터목':'천왕봉'):run.halla?(i<12?'제주 오름':i<27?'구상나무 숲':'백록담 능선'):run.seorak?(i<12?'설악 계곡':i<24?'울산바위':'대청봉'):i<12?'북한산성 숲길':i<24?'노적봉 바윗길':'백운대 암릉';
const dayKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const dailyLabel=()=>save.daily?.day===dayKey()?'오늘 '+save.daily.score+'점':'오늘의 도전';
const theme=(a=run,i=a.i)=>a.seorak?(i>=24?0:3):a.wol?4:1;
function randomStep(a){
 a.seed=(Math.imul(1664525,a.seed)+1013904223)>>>0;
 return a.seed/4294967296
}
function checkpoint(m){
 if(!run||run.done||run.drill)return;
 save.trip={mode:m,clock,run:JSON.parse(JSON.stringify(run))};store()
}
function restoreTrip(){
 const t=save.trip;if(!t)return;
 run=JSON.parse(JSON.stringify(t.run));clock=t.clock;fly=null;toast=0;
 for(let i=1;i<run.levels.length;i++)Hazard.ease(run,i); // hikes saved before build 69
 run.cam=run.i;run.land=clock;run.offset=0;RangeFx.reset();
 screens(t.mode)
}
// Eight deliberate edge landings, clear of mandatory rope and lift destinations.
const constellations=[
 [2,6,8,11,16,21,27,34],
 [2,6,11,16,28,29,33,41],
 [3,6,11,17,21,29,36,42],
 [2,6,11,16,27,29,37,45],
 [2,6,10,16,22,27,34,38]
];
function expeditionMenu(){
 const wins=Journal.wins();
 return panel('별길 원정','완등한 산에서 열려요. 움직이는 별 8개 중 6개를 모아 정상에 오르세요.<small>첫 성공 +40 · 여덟 별 완성 +30 도토리</small>',
 ...badges.map(([name],k)=>wins[k]>0?btn(name+'　★ '+(save.sky?.[k]||0)+'/8'+(save.sky?.[k]>=6?'　완료':''),'sky'+k):'<small>'+name+' · 완등 필요</small>'),btn('돌아가기','routes'))
}
function screens(m){
 if(m==='play'&&['path','power','rest'].includes(mode))run.cam=run.i;
 if(m==='trek'&&mode!=='trek')Trek.origin(mode);
 mode=m;aim=null;queue=null;keyboard=0;
 ui.dataset.mode=m;
 if(['path','power','rest'].includes(m))run.cam=run.i;
 if(['play','path','power','rest','spent'].includes(m)){Journal.climate(run);checkpoint(m)}
 let a=run,h=save.hut,n=save.nuts;
 if(m==="atlas"){Expedition.draw();return}
 if(Journal.screen(m))return;
 switch(m){
 case 'lantern':Lantern.hub();break;
 case 'home':
 ui.innerHTML=(save.wins||save.guided?'':Locale.menu())+bar(tag('도토리 '+n+'<span class="tops"> · 완등 '+save.wins+'</span>'),Hearts.chip()+btn('⚙<span class="word"> '+Relay.say('설정','Settings','设置')+'</span>','settings'))+Heroes.bubble()+'<div id=foot><div class="launchRow">'+Traverse.link()+Lantern.entry()+btn(save.trip?'이어 오르기 · '+height(save.trip.run.i,save.trip.run)+'m':'산행 출발',save.trip?'continue':'routes',true)+'</div>'+'<div class="row menu">'+btn(Relay.say('마을','Village','村庄'),'town')+btn(Relay.say('상점','Shop','商店'),'store')+btn(Relay.say('공방','Workshop','工坊'),'shop')+btn(Relay.say('산행 여권','Passport','登山护照'),'book')+btn(save.wins?Relay.say('도전 · 야간','Daily · Night','挑战 · 夜登'):dailyLabel(),'daily')+Legends.link()+'</div>'+'</div>';break;
 case 'drilled':ui.innerHTML=Tutorial.finished();break;
 case 'hero':Heroes.show();break;
 case 'gear':Heroes.gear();break;
 case 'stamp':Legends.show();break;
 case 'legends':Legends.room();break;
 case 'hearts':Hearts.show();break;
 case 'town':Town.enter();break;
 case 'store':Kit.shop();break;
 case 'quests':Quests.show();break;
 case 'gems':Explore.gems();break;
 case 'explore':Explore.show();break;
 case 'camp':Camp.show();break;
 case 'boss':Boss.show();break;
 case 'trek':Trek.show();break;
 case 'sky':ui.innerHTML=expeditionMenu();break;
 case 'routes':
 ui.innerHTML=save.trip?panel('진행 중인 산행',(save.trip.run.wol?'월출산':save.trip.run.jiri?'지리산':save.trip.run.halla?'한라산':save.trip.run.seorak?'설악산':'북한산')+' · '+height(save.trip.run.i,save.trip.run)+'m',btn('이어 오르기','continue',true),btn('산행을 포기하고 새로 선택','discard'),btn('마을로','town')):
 panel('어느 산에 오를까요?','동물 옆 민트 선에 착지하면 구조 성공!<small>세 마리와 완등하면 구조대 깃발과 도토리 +15</small>',Journal.picks(),steepPick(),Traverse.link(),Tour.link(),Ads.backpack(),btn('북한산 · 백운대 836 m'+grade(0)+'<small>'+ledges(0)+'구간 · '+Ridge.titles[0]+' '+(save.ridges?.[0]||0)+'/6 · 빠른 연속 착지</small>','start',true),btn('설악산 · 대청봉 1,708 m'+grade(1)+'<small>'+ledges(1)+'구간 · '+Ridge.titles[1]+' '+(save.ridges?.[1]||0)+'/6 · 상승기류 연속 도약</small>','seorak'),btn('한라산 · 백록담 1,947 m'+grade(2)+'<small>'+ledges(2)+'구간 · '+Ridge.titles[2]+' '+(save.ridges?.[2]||0)+'/6 · 감귤 수확과 제주 노루</small>','halla'),btn('지리산 · 천왕봉 1,915 m'+grade(3)+'<small>'+ledges(3)+'구간 · '+Ridge.titles[3]+' '+(save.ridges?.[3]||0)+'/6 · 꿀길과 반달곰</small>','jiri'),btn('월출산 · 천황봉 809 m'+grade(4)+'<small>'+ledges(4)+'구간 · '+Ridge.titles[4]+' '+(save.ridges?.[4]||0)+'/6 · 흔들다리와 수리부엉이</small>','wol'),Expedition.link(),btn('동료 탐험','trek'),save.wins?btn('★ 별길 원정','sky'):'',row(btn('마을 산책','town'),btn('홈','home')));if(!save.trip)trailCards();break;
 case 'daily':
 ui.innerHTML=panel('오늘의 북한산','매일 새 코스 · 로프 재도전 보정 없음\n당일 최고 점수를 여권에 남깁니다.\n오늘 첫 완등 보너스 +20 도토리'+(save.daily?.day===dayKey()?'<small>오늘 최고 '+save.daily.score+'점 · 보상 수령 완료</small>':'')+(save.trip?'\n시작하면 진행 중인 산행이 종료됩니다.':''),btn('오늘의 도전 시작','challenge',true),save.wins?btn('달빛 산행 · 반딧불 최고 '+(save.lights||0)+'/9','night'):'',btn('돌아가기','home'));break;
 case 'hut':case 'pets':case 'shop':Village.show(m);break;
 case 'records':Relay.show();break;
 case 'views':ui.innerHTML=Lookouts.page();break;
 case 'book':
 ui.innerHTML=panel('산행 여권','<small>다섯 봉우리의 기록</small>',row(btn('사진첩','album'),btn('도전 과제','goals')),btn(Lookouts.title(),'views'),btn(Relay.title(),'records'),Journal.ready()?btn('별빛 귀환 · 엔딩','ending',true)+(Journal.after()?btn('여섯 갈래의 봄 · 후일담','epilogue'):''):'', '<div class="ledger">'+badges.map(([name,task,max],i)=>{
   const n=save.medals?.[i]||0,stars=[.3,.65,1].filter(q=>n>=Math.ceil(max*q)).length;
   return '<div><b>'+name+'</b><span>'+task+' '+n+'/'+max+'</span><i>'+'★'.repeat(stars)+'<s>'+'★'.repeat(3-stars)+'</s></i><em>'+Journal.wins()[i]+'회</em><u class="'+((save.patrolFlags||0)>>i&1?'got':'')+'">⚑</u></div>'
 }).join('')+'</div><span class="trailStats"><b>'+'최고 점수 '+save.best+'</b><b>'+'별 '+(save.stars||0)+'개</b></span><div class="stamps">'+['숲길','암벽','무실수','꽃길'].map((v,i)=>'<span class="'+(save.flags.includes(i)?'got':'')+'">'+v+'</span>').join('')+'</div><small>'+(save.bird?'박새와 친구가 되었어요':'박새를 만나 완등하면 동료가 돼요')+'</small>'+(save.records.length?'<small>'+save.records.map(v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;')).join('<br>')+'</small>':''),btn('돌아가기','home'));break;
 case 'play':
 ui.innerHTML=bar(tag(life(a)+' 줄 '+a.rope),'<div class=hud>'+(a.sky?'★ '+(a.stars||0)+'/8':a.night?'반딧불 '+a.lights+'/9':zone(a.i))+'  '+height(a.i)+'m<progress max='+topStep()+' value='+a.i+'></progress></div>'+'<button aria-label="일시정지" data-id="pause">Ⅱ</button>')+(a.guide?Tutorial.draw()+'<div id=tip></div>':'<div id=tip></div><div id=foot>'+tag(Settings.keys(Hazard.hint()||lesson(a)||Lookouts.hint()||(typeof Moves!=='undefined'&&Moves.hint())|| (Ridge.active(a,a.i)?Ridge.hint(a):a.sky&&a.levels[a.i+1]?.star?'별을 짧게 탭 · 키보드 A 후 ← → 로 조준':a.levels[a.i+1]?.bridge?'흔들다리 · 종이 있는 쪽 끝에 착지!':a.levels[a.i+1]?.fork?'벌꿀 '+a.honey+'/10 · 좁은 꿀단지 발판 +400점':grove()?'귤 '+a.citrus+'/7 · 수확! 표시가 뜨면 점프':rescueAt(a.i+1)?'구조 '+a.rescued.length+'/3 · '+(globalThis.matchMedia?.('(pointer:coarse)').matches?'동물을 탭하세요':'민트 선에 착지 (A 후 ← →)'):lift()&&save.liftLearned?'↑↑  ·  +180':lift()?'두 번 탭 또는 스페이스 두 번 · 금색 +180':grip()?(assist()?'로프 속도 완화 · 초록에서 놓기':'로프 · 초록 구간에서 손을 떼세요'):isLight(a.i+1)?'민트빛 원에 착지 · 반딧불 +250점':a.i===0?'누른 채 좌우로 조준하고 놓아 점프':a.i===1?(a.plan?Relay.say('금빛 중앙 '+climbs.every+'연속 착지 → 안전줄 +1',climbs.every+' center landings in a row → +1 rope','连续'+climbs.every+'次落在中央 → 安全绳 +1'):'금빛 중앙 5연속 착지 → 안전줄 +1'):a.i===2&&sprint()?'금색 막대가 남을 때 중앙 착지 +100점':a.i===2?'빨간 발판에선 숫자가 끝나기 전에 점프':a.i===3?'점프 중 한 번 더 탭하면 방향 보정':bloom(a.i)?'꽃길 · 공중에서 발판을 다시 탭!':a.i===5?'가장자리의 별을 노리면 +300점':a.i===4?'민트 발판 중앙을 짧게 탭하면 자동 추적':('도토리 '+a.nuts+'　·　연속 '+a.combo+'　·　'+a.score+'점'))))+'</div>'+Kit.bar()+Lookouts.guide(a));break;
 case 'path':ui.innerHTML=panel(a.wol?'구름다리 갈림길':a.jiri?'계곡 갈림길':a.halla?'사라오름 갈림길':a.seorak?'단풍 계곡 갈림길':'산성 갈림길','현재 목재 '+(a.wood||0)+' · 광석 '+(a.ore||0)+'개\n필요한 재료에 맞춰 길을 골라요.',btn('솔숲길 · 넓은 발판 · 박새와 목재','forest',true),btn('화강암길 · 좁은 발판 · 여우와 광석','cliff'),detour(Relay.offer(a),Camp.invite(),a.patrol?btn('숨은 길 탐험 · '+(a.maps?.[a.i]?.done?'완료':a.i===12?'1장':'2장'),'explore'):''));break;
 case 'power':ui.innerHTML=panel(a.wol?'달빛 쉼터':a.jiri?'장터목 대피소':a.halla?'진달래밭 대피소':a.seorak?'설악 대피소':'노적봉 쉼터','마지막 암릉에는 옆바람이 불어요.\n정상까지 쓸 장비 하나를 골라요.',btn('등산화 · 착지 범위 확대','boots',true),btn('바람막이 · 돌풍 무시','wind'),btn('도토리 주머니 · 수집량 두 배','bag'),detour(Camp.invite(),a.patrol?btn('숨은 길 탐험 · '+(a.maps?.[a.i]?.done?'완료':a.i===12?'1장':'2장'),'explore'):''));break;
 case 'rest':ui.innerHTML=panel(zone(a.i)+' '+Relay.say('쉼터','rest stop','休息处'),Relay.say('쉬면서 체력과 안전줄을 채웠어요. 넘어져도 여기서 한 번 다시 도전해요.','Rested: heart and rope restored. If you fall, you get one more try from here.','休息后恢复了体力和安全绳。跌落后可从这里再挑战一次。')+'\n'+height(a.i)+' m · '+a.i+' / '+topStep(),btn(Relay.say('따뜻한 간식 · 체력 +1','Warm snack · Health +1','热点心 · 体力 +1'),'rest-meal',a.hp<full(a)),a.rope<climbs.ropes?btn(Relay.say('밧줄 정비 · 안전줄 +1','Mend the rope · Rope +1','整理绳索 · 安全绳 +1'),'rest-cord',a.hp>=full(a)):'',btn(Relay.say('도토리 줍기 · 도토리 +12','Gather acorns · +12','捡橡果 · +12'),'rest-nuts',a.hp>=full(a)&&a.rope>=climbs.ropes));break;
 case 'pause':
 {
   const metrics='<span class="trailStats"><b>'+height(a.i)+' m</b><b>'+Locale.tr('체력')+' '+a.hp+'/'+full(a)+'</b><b>'+Locale.tr('안전줄')+' × '+a.rope+'</b></span>';
   const touch=globalThis.matchMedia?.('(pointer:coarse)').matches;
   if(a.drill){ui.innerHTML=panel('잠시 쉬기',Relay.say('튜토리얼 연습 중이에요','You are in the tutorial','正在进行教程'),btn(Relay.say('계속하기','Continue','继续'),'resume',true),btn('홈','home'));break}
   ui.innerHTML=panel('잠시 쉬기',Journal.label(a)+' · '+Village.loadout(a)+metrics+'<span class="winMark">목재 '+(a.wood||0)+' · 광석 '+(a.ore||0)+'개</span>'+
     '<small>'+Locale.tr('손을 떼면 점프해요. 공중에서 한 번 더 탭해 방향을 바꿔요.')+'</small>'+(a.walk?'<small class="keys">'+(touch?Relay.say('◀ ▶ 를 누르면 발판 위를 걸어요','Hold ◀ ▶ to walk on the ledge','按住 ◀ ▶ 在踏板上行走'):Relay.say('← → 걷기 · 스페이스 점프 · A 누른 뒤 ← → 조준','← → walk · Space jump · A, then ← → aim','← → 行走 · 空格跳跃 · 按 A 后 ← → 瞄准'))+'</small>':touch?'':'<small class="keys">스페이스 자동 조준 · ← → 수동 조절</small>'),
     btn('계속 오르기','resume',true),row(btn('⚙ '+Relay.say('설정','Settings','设置'),'settings'),btn(a.first?'홈':'마을로',a.first?'home':'town')),btn('이번 산행 포기','abandon'));
   break
 }
 // Out of health after every free chance. An ad gives three hearts, the second one on the same hike five.
 case 'spent':ui.innerHTML=panel(Relay.say('체력을 다 썼어요','Out of health','体力用尽了'),height(a.i)+' m'+climbed({...a,reach:save.reach?.[course(a)]||0})+Ads.note(),Ads.button('ad-rescue',Relay.say('광고 보고 이어 오르기','Watch an ad, climb on','看广告继续攀登')+'<small>♥ '+extra(a)+Relay.say(' 받기','','')+'</small>',false),a.tour?btn(Relay.say('여기서 마치기','End the climb here','到此为止'),'ad-end',!Ads.can(false)):btn('다시 도전','retry',!Ads.can(false)),a.tour?'':btn(Relay.say('산행 마치기','End the hike','结束登山'),'ad-end'));break;
 case 'lost':ui.innerHTML=panel('구조 완료',height(a.i)+'m까지 올랐어요.\n도토리 '+a.reward+'개를 가져왔어요.<small>'+a.loot+'</small>'+climbed(a)+Tour.note(a)+(a.plan&&!a.day&&!a.first?'<small>'+Relay.say('다음 도전엔 안전줄을 '+Hazard.lost(a)+'개 더 드려요','Next try starts with '+Hazard.lost(a)+' extra rope'+(Hazard.lost(a)>1?'s':''),'下次出发多带 '+Hazard.lost(a)+' 条安全绳')+'</small>':''),btn('다시 도전','retry',true),a.tour?Tour.next(a):'',Lantern.linkResult(a),row(btn('마을 산책','town'),btn('홈','home')));break;
 case 'win':ui.innerHTML=panel(a.wol?'천황봉 완등 · 809 m':a.jiri?'천왕봉 완등 · 1,915 m':a.halla?'백록담 완등 · 1,947 m':a.seorak?'대청봉 완등 · 1,708 m':'백운대 완등  ·  836 m',(a.plan?seal(cleanRank(a),a.score)+'<span class="trailStats"><b>★ '+(a.stars||0)+'</b><b>♥ '+a.rescued.length+'/3</b><b>✿ '+(a.flowers||0)+'/3</b><b>× '+a.max+'</b></span>':'')+(a.patrol&&a.mark?'<small>'+a.mark+'</small>':'')+(a.night?'반딧불 '+a.lights+'/9 · 최고 '+save.lights+'개\n':'')+(a.jiri?'벌꿀 '+a.honey+'/10 · 최고 '+save.honeyBest+'개\n':'')+(a.halla?'감귤 '+a.citrus+'/7 · 최고 '+save.citrusBest+'개\n':'')+(a.patrol&&(!a.plan||a.rescued.length===3)?'동물 구조 '+a.rescued.length+'/3'+(a.rescued.length===3?' · 깃발 획득 +15':'')+'\n':'')+(a.plan?'':a.score+'점　★ '+(a.stars||0)+'　연속 '+a.max+'회 · 꽃길 '+(a.flowers||0)+'/3\n')+'도토리 +'+a.reward+'  ·  '+(a.route==='forest'?'숲길':'암벽')+' 도장'+(!a.misses?' · 무실수':'')+'<small>'+a.loot+'</small>'+''+(a.tripled?'<small class="passNote" role="status">'+Relay.say('도토리 3배! 모두 +','Triple acorns! +','3倍橡果！共 +')+3*a.reward+'</small>':Ads.note())+'<small>'+(a.noPhoto?'사진 저장 공간을 확인해 주세요':volatile?'임시 플레이 · 저장 불가':a.firstDaily?'오늘 첫 완등 +20 포함':'여권에 기록했어요')+'</small>',a.first?'<small class="opened">✦ '+Relay.say('솔바람 마을, 다섯 산 종주, 등불 대장정이 열렸어요!','The village, Five Ranges and Lantern Trek are open!','村庄、五山穿越、灯火远征已开启！')+'</small>':'',a.tripled||!a.reward?'':Ads.button('ad-nuts',Relay.say('광고 보고 도토리 3배 받기','Watch an ad for triple acorns','看广告领取3倍橡果')+'<small>+'+a.reward+' → +'+3*a.reward+'</small>',false),Tour.note(a),Tour.next(a),Journal.ready()&&!save.ended?btn('다섯 산 완등 · 엔딩','ending',true):'',Lantern.linkResult(a),btn('정상 사진 보기','photo',a.leg==null&&!a.tour),btn('다른 산 오르기','routes'),a.first?'':Expedition.link(),row(btn('마을 산책','town'),btn('다시 도전','retry')));break;
 case 'photo':ui.innerHTML='<div id=foot>'+row(btn('사진 저장','download',true),btn('결과로','win'))+'</div>';break;
 }
}
// How far this try got, against the summit, the rest stops and the best earlier try on the same mountain.
function climbed(a){
 if(a.reach==null)return '';
 const T=Relay.say,top=topStep(a),left=top-a.i,at=n=>Math.min(100,n/top*100).toFixed(1)+'%',camps=[];
 for(let i=24;i<top;i++)if(rest(i,a))camps.push(i);
 return '<div class="climbed" role="img" aria-label="'+a.i+' / '+top+'"><i style="width:'+at(a.i)+'"></i>'+camps.map(i=>'<s style="left:'+at(i)+'"></s>').join('')+(a.reach?'<u style="left:'+at(a.reach)+'"></u>':'')+'</div><small>'+(a.i>a.reach&&a.reach?'<b class="opened">'+T('가장 높이 올랐어요!','Your highest yet!','刷新最高纪录！')+'</b>':a.reach>a.i?T('최고 기록까지 ','To your best: ','距最高纪录 ')+(a.reach-a.i)+T('칸',' ledges','级')+' · ':'')+T('정상까지 ','To the summit: ','距山顶 ')+left+T('칸',' ledges','级')+'</small>'
}
function lesson(a){
 if(!a.first||grip())return '';
 const T=Relay.say,here=a.levels[a.i],next=a.levels[a.i+1]||{};
 if(a.i===0)return touch()?T('빛나는 발판을 눌러 보세요','Tap the glowing ledge','点击发光的踏板'):T('빛나는 발판을 클릭하세요','Click the glowing ledge','点击发光的踏板');
 if(here.crack)return T('빨간 발판은 곧 무너져요. 서둘러요!','Red ledges crumble. Hurry!','红色踏板会塌，快跳！');
 if(a.i===1)return T('한가운데에 내리면 점수가 쌓여요','Land in the center to build a streak','落在正中央可累积连击');
 if(a.i===2)return T('누른 채 움직이면 더 정확하게 조준해요','Hold and slide for a finer aim','按住滑动可精确瞄准');
 if(a.i===3)return T('안전줄이 있으면 떨어져도 괜찮아요','A rope saves you when you miss','有安全绳就不怕失足');
 if(next.moving)return T('움직이는 발판도 가운데를 누르면 돼요','Tap the center of a moving ledge too','移动的踏板也点中央');
 if(next.star)return T('별이 있는 끝을 노리면 +300점','Aim for the edge with the star: +300','瞄准有星星的边缘 +300');
 return ''
}
const detour=(...b)=>b.join('')?'<div class="detour"><small>'+Relay.say('들렀다 가기 · 안 해도 돼요','Side trips · optional','顺路活动 · 可跳过')+'</small>'+b.join('')+'</div>':'';
// The steep trail is the player's choice, open from the first summit.
const steepPick=()=>save.wins?'<div class="steep">'+[[false,'보통 길','Normal','普通路'],[true,'험한 길 ▲','Steep ▲','险路 ▲']].map(([v,...t])=>'<button data-id="steep-'+(v?1:0)+'" aria-pressed="'+(!!save.steep===v)+'">'+Relay.say(...t)+'</button>').join('')+'</div>'+(save.steep?'<small class="steepNote">'+Relay.say('더 빠르고 좁아요 · 무료 재도전 없음 · 완등 도토리 +40','Faster and narrower · no free second chance · +40 acorns','更快更窄 · 没有免费重试 · 登顶 +40 橡果')+'</small>':''):'';
// A mountain remembers: each summit makes the next climb there one step rougher, a lost hike one step kinder.
const heat=k=>clamp(Math.floor(+save.heat?.[k]||0),0,3);
const heatName=n=>Relay.say('험난 +','Rough +','险度 +')+n;
// The summit seal: a letter for how clean the climb was, next to the score.
const letters='CBAS',seal=(n,score)=>'<span class="sealRow"><b class="rankSeal rk'+n+'">'+letters[n]+'</b><span class="winScore">'+score.toLocaleString('en-US')+'<i>pt</i></span></span>';
// Falls allowed for a grade grow with the length of the hike.
const cleanRank=a=>{const m=a.misses*(a.long>54?.75:1);return a.camped||a.saved?Math.min(1,m>5?0:1):m<2?3:m<4?2:m<6?1:0};
// Health inside a hike. Hikes saved before build 65 filled up to three.
const full=a=>a.full||3;
const life=a=>'<span class="life" role="img" aria-label="'+Locale.tr('체력')+' '+a.hp+'/'+full(a)+'">'+'<i></i>'.repeat(Math.max(0,a.hp))+'<i class="off"></i>'.repeat(Math.max(0,full(a)-a.hp))+'</span>';
const best=k=>save.ranks?.[k]!=null?' <b class="rkt rk'+save.ranks[k]+'">'+letters[save.ranks[k]]+'</b>':'';
const grade=k=>(heat(k)?'<i class="grade peak">'+heatName(heat(k))+'</i>':'')+((save.steepWins||0)>>k&1?'<i class="grade peak">▲</i>':'')+'<i class="grade">'+Relay.say('난이도','Level','难度')+' '+'●'.repeat(k+1)+'<s>'+'●'.repeat(4-k)+'</s>'+best(k)+'</i>';
// Real scenery behind each mountain button, painted once per session.
const trailArt=new Map();
function trailCards(list){
 let drew=false;
 ['start','seorak','halla','jiri','wol'].forEach((id,k)=>{
   const button=list?list[k]:ui.querySelector('[data-id="'+id+'"]');if(!button)return;
   let tile=trailArt.get(k);
   if(!tile){
     drew=true;
     [()=>scene(4),drawSeorak,drawHalla,drawJiri,drawWolchul][k](c,W,H,20,now);
     tile=document.createElement('canvas');tile.width=300;tile.height=66;
     const z=Math.min(W,680),deep=66*z/300;
     tile.getContext('2d').drawImage(canvas,(W-z)*.5,H*[.43,.28,.42,.31,.47][k]-deep/2,z,deep,0,0,300,66);
     tile.setAttribute('aria-hidden','true');if(bg.complete&&bg.naturalWidth)trailArt.set(k,tile)
   }
   const label=document.createElement('span');label.innerHTML=button.innerHTML;
   button.classList.add('panorama');button.replaceChildren(tile,label)
 });
 if(drew)render()
}
let pendingExit=null;
function confirmExit(id){
 pendingExit={id,from:mode};
 mode='confirm';ui.dataset.mode=mode;
 ui.innerHTML=panel('산행을 종료할까요?',height(save.trip.run.i,save.trip.run)+'m · '+Locale.tr('현재 산행을 다시 이어갈 수 없어요.'),
   btn('취소','keepTrip',true),btn('산행 종료','endTrip'))
}
function gameBack(){
 if(Settings.close())return true;
 if(Intro.active()){Intro.close();return true}
 const dialog=ui.querySelector('dialog[open]');
 if(dialog){dialog.close();return true}
 if(Traverse.active())return Traverse.back();
 if(mode==='dress'){Outfit.back();return true}
 if(mode==='home')return false;
 if(mode==='lantern'||mode.startsWith('lt')){Lantern.back();return true}
 if(mode==='routes'||mode==='book'){screens('home');return true}
 if(mode==='play'||mode==='pause'){screens(mode==='play'?'pause':'play');return true}
 if(mode==='spent'){if(!Ads.busy())finish(false);return true}
 if(mode==='confirm'){screens(pendingExit.from);pendingExit=null;return true}
 const back=ui.querySelector('[data-id="trail-back"],[data-id="boss-home"],[data-id="home"],[data-id="town"],[data-id="book"]');
 if(back)back.click();
 else screens('home');
 return true
}
ui.onclick=e=>{
 const id=e.target.closest('button')?.dataset.id;if(!id)return;unlock();ping(76);
 if(id==='settings'){Settings.open();return}
 if(id==='tut-skip'){Tutorial.skip();return}
 if(id==='tut-again'){Tutorial.replay();return}
 Ads.clear();
 if(id==='ad-end'){if(mode==='spent')finish(false);return}
 if(id.startsWith('ad-')){Ads.act(id);return}
 if(/^heart-[15]$/.test(id)){Hearts.buy(+id.slice(6));return}
 if(id==='steep-0'||id==='steep-1'){save.steep=id==='steep-1';store();screens('routes');return}
 if(id==='routes'&&mode==='home'&&fresh()&&!save.trip){start();return}
 if(mode==='play'&&/^skill-[0-2]$/.test(id)){Kit.use(+id.at(-1));return}
 if(id==='intro'){Intro.open();return}
 if(id==='hero'||id.startsWith('hero-')||id==='gear'||id.startsWith('gear-')){Heroes.act(id);return}
 if(id==='stamp'||id==='stamp-take'||id.startsWith('legend')){Legends.act(id);return}
 if(id==='keepTrip'){gameBack();return}
 if(id==='endTrip'){
   if(!pendingExit)return;
   const action=pendingExit.id;pendingExit=null;
   if(action==='challenge'||action==='night')start(action==='challenge',action==='night');
   else{delete save.trip;store();screens(action==='discard'?'routes':'home')}
   return
 }
 if(save.trip&&['discard','abandon','challenge','night'].includes(id)){confirmExit(id);return}
 if(id.startsWith('dress')){Outfit.act(id);return}
 if(id.startsWith('range')){Traverse.act(id);return}
 if(id==='lantern'||id.startsWith('lt')){Lantern.act(id);return}
 if(id.startsWith('atlas')){Expedition.act(id);return}
 if(/^practice-[0-4]$/.test(id)){Relay.practice(+id.at(-1));return}
 if(/^lang-(ko|en|zh)$/.test(id)){save.lang=id.slice(5);document.documentElement.lang=save.lang;document.title=Locale.tr('산행 2');store();screens('home');return}
 if(mode==='gems'&&/^gem-[0-4]$/.test(id)){Explore.craft(+id.at(-1));return}
 if(mode==='explore'&&Explore.act(id)||mode==='camp'&&Camp.act(id)||mode==='boss'&&Boss.act(id)||mode==='quests'&&Quests.act(id)||mode==='store'&&Kit.trade(id))return;
 if((mode==='trek'&&Trek.act(id))||Journal.act(id)||Village.action(id))return;
 if(/^sky[0-4]$/.test(id)){
   const k=Number(id[3]);
   if(!save.trip&&Journal.wins()[k]>0)start(false,false,k===1,k===2,k===3,k===4,true);
   return
 }
 switch(id){
 case 'meteor':if((save.views&32767)===32767){save.meteor=save.meteor===false;store();screens('views')}break;
 case 'sound':save.sound=!save.sound;store();screens(mode);break;
 case 'discard':screens('routes');break;
 case 'wol':if(!save.trip)start(false,false,false,false,false,true);break;
 case 'jiri':if(!save.trip)start(false,false,false,false,true);break;
 case 'halla':if(!save.trip)start(false,false,false,true);break;
 case 'seorak':if(!save.trip)start(false,false,true);break;
 case 'start':start();break;
 case 'tour':Tour.go();break;
 case 'continue':restoreTrip();break;
 case 'night':if(save.wins)start(false,true);break;
 case 'challenge':start(true);break;
 case 'abandon':screens('home');break;
 case 'retry':if(mode==='spent')finish(false);start(!!run.day,!!run.night,!!run.seorak,!!run.halla,!!run.jiri,!!run.wol,!!run.sky,run.leg);break;
 case 'resume':screens('play');break;
 case 'relay':if(mode==='path')Relay.toggle();break;
 case 'forest':case 'cliff':run.route=id;generate(13,24);screens('play');RangeFx.heading(zone(12),id==='forest'?'솔숲길':'화강암길');break;
 case 'boots':case 'wind':case 'bag':run.power=id;generate(25,topStep());screens('play');RangeFx.heading(zone(run.wol||run.halla||run.jiri?30:24),height(24)+' m');break;
 case 'rest-meal':case 'rest-cord':case 'rest-nuts':if(mode!=='rest')break;if(id==='rest-meal')run.hp++;else if(id==='rest-cord')run.rope++;else run.nuts+=12;run.land=clock;screens('play');RangeFx.heading(zone(run.i),height(run.i)+' m');break;
 case 'download':{render();const a=document.createElement('a');a.download=run.wol?'Wolchulsan.png':run.jiri?'Jirisan.png':run.halla?'Hallasan.png':run.seorak?'Seoraksan.png':'Bukhansan.png';a.href=canvas.toDataURL();a.click();break}
 default:screens(id);
 }
};
function start(daily=false,night=false,seorak=false,halla=false,jiri=false,wol=false,sky=false,leg=null){
 const drill=Tutorial.drilling;
 if(!drill&&!Hearts.spend())return false;
 clock=0;keyboard=0;fly=null;face=1;toast=0;
 run={ridge:!daily&&!night,seals:0,sky,wol,feat:0,jiri,honey:0,halla,citrus:0,patrol:!daily&&!night,rescued:[],seorak,night,lights:0,day:daily?dayKey():0,seed:daily?dayKey():Math.floor(Math.random()*4294967296),i:0,full:5+(save.hut>=2?1:0),hp:5+(save.hut>=2?1:0),rope:1+(save.hut>=1?1:0),nuts:0,score:0,max:0,combo:0,misses:0,cam:0,land:-1,levels:[{x:0,w:175}]};
 if(leg!=null){run.leg=leg;run.season=[0,2,3][leg%3]}
 if(drill||fresh()&&!daily&&!night&&!sky&&leg==null&&!course(run))Object.assign(run,{first:true,ridge:false,patrol:false,season:0,tough:0});
 else if(run.patrol&&!sky&&leg==null)run.tough=course(run);
 if(daily)run.tough=2;
 if(Hazard.on&&(run.first||run.ridge&&!sky&&leg==null))run.long=run.first?54:LONG;
 run.layoutSeed=run.seed;run.scenic=run.patrol&&!sky;if(Hazard.on)run.walk=true;if(run.tough!=null&&!run.first&&!daily&&save.steep&&save.wins)run.steep=true;if(Hazard.on&&run.tough!=null&&!run.first&&!daily)run.heat=Math.min(3,Math.max(heat(course(run)),Tour.lap()));Hazard.plan(run);if(run.plan&&!run.first&&!daily)run.rope=run.heat?Math.max(0,run.rope-(run.heat>1?1:0)):run.rope+Hazard.lost(run);
 run.phase=run.seed%3;Village.setup(run);Outfit.apply(run);if(!drill){run.perks=Heroes.power();run.guard=run.perks.shield||0;run.full+=run.perks.hp||0;run.hp+=run.perks.hp||0;run.legend=save.legend||''}if(!drill)Kit.prepare();if(!drill&&Ads.leave(run.patrol&&!sky&&leg==null)){run.packed=true;run.hp++;run.rope++}if(run.patrol)run.rope+=save.jewels?.[course(run)]||0;Tutorial.begin(run);generate(1,12);if(run.guide)Tutorial.prepare();RangeFx.reset();screens('play');if(!run.guide)RangeFx.heading(zone(0),Locale.tr(badges[course(run)][0])+(run.heat?' · '+heatName(run.heat):''));if(!drill)Metrics.hike('start',run);return true
}
// Later peaks ask for more: narrower ledges, more of them moving, less time on the crumbling ones.
const perk=(k,a=run)=>a?.perks?.[k]||0;
const climbs={width:[1,.86,.77,.7,.65],sway:.09,hurry:.22,ropes:5,cap:2,every:9,narrow:[.85,.72,.66,.66,.62]};
function harden(a,b,i){
 const k=(a.plan?climbs.narrow:climbs.width)[a.tough]*(a.steep?.88:1)*.95**(a.heat||0)*.98**stage(i,a);
 b.w=Math.max(b.bridge?80:46,Math.round(b.w*k));
 if(a.tough>1&&i%3===0&&!b.fork&&!b.snow&&!lift(i-1)&&!Ridge.active(a,i-1))b.moving=true
}
function generate(lo,hi){
 const a=run,l=a.levels;
 for(let i=lo;i<=hi;i++){
   const hard=i>24||a.route==='cliff',safe=i===12||i===24||rest(i)||i===topStep(),f=fold(i);
   const x=safe?0:i<4?(a.wol?[0,-67,102,-88]:a.jiri?[0,98,-72,113]:a.halla?[0,-92,52,-61]:[0,69,-37,80])[i]:clamp(l[i-1].x+(l[i-1].x>0?-1:1)*(75+randomStep(a)*95),-119,119);
   l[i]={x,moss:a.jiri,basalt:a.halla,heath:a.halla&&i>=13&&i<=30,maple:a.seorak&&i<25,snow:a.seorak&&i>=25,star:[6,11,16,21,27,30,34].includes(f)?(i%2?1:-1):0,w:safe?155:i<4?108:hard?(i>24?76:74):94,moving:!safe&&!lift(i-1)&&i>4&&i%3===2,crack:!(a.halla&&i===30)&&!safe&&!lift(i)&&i>3&&i%5===0,bird:i===18&&a.route==='forest'&&!save.bird};
   if(a.sky){
     const index=constellations[course(a)].indexOf(i);
     l[i].star=0;
     if(index>=0){
       Object.assign(l[i],{moving:true,x:clamp(x,-94,94),star:index%2?1:-1,w:88});
     }
   }
   if(a.wol&&!safe&&[3,8,11,14,17,21,25,30,33,37].includes(f)){
     Object.assign(l[i],{bridge:true,moving:true,crack:false,star:0,w:100,x:clamp(x,-100,100)})
   }
   if(a.jiri&&!safe&&[3,8,14,17,21,25,33,38,42,46].includes(f)){
     l[i].fork=x>0?-112:112;l[i].moving=false;l[i].crack=false
   }
   Ridge.build(a,l[i],i);if(a.first&&l[i].crack)l[i].moving=false;if((a.tough||a.plan&&!a.first)&&!safe&&i>3)harden(a,l[i],i);Lookouts.build(a,l[i],i);Hazard.build(a,l[i],i);if(a.leg!=null)Lantern.decorate(a,l[i],i)
 }
}
const pos=(i,t)=>{const b=run.levels[i];return b.x+(b.hz==='swing'?Hazard.swing(b,i,t):b.bridge?Math.sin(t*1.55+i)*43:b.moving?(run.scenic?Lookouts.motion(run,i,t):Math.sin(t*1.8+i)*26)*(1+climbs.sway*toughness()):0)};
// At fixed rings the safety line carries the squirrel up on a timed release.
function gripAt(i){if(run?.guide)return Tutorial.ring(i);return !!run&&((run.jiri?[9,22,31,39,43]:run.halla?[8,22,31,39,43]:run.seorak?[8,22,31,34,39]:[8,22,31,34]).includes(fold(i))||(run.route==='cliff'&&[14,17,19].includes(i)))}
const grip=()=>!!run&&gripAt(run.i);
function assist(){return run.day?0:Math.min(3,run.slips||0)}
function ropeRate(){return (run.i<12?2.35:3.15)*(run.weather===1?.84:1)*(run.calm>run.i?.72:1)*(1-.11*assist())*(Kit.rank('rope')?1-.06*(Kit.rank('rope')+1):1)}
function limit(){return (Hazard.limit()||3-climbs.hurry*toughness())+perk('crack')+(run.outfit?.includes('snow')?1:0)+(run.weather===3?.65:0)+(Kit.has('tea')?1:0)+(run.pet==='deer'?.5*run.bond:run.pet==='hare'?.4*run.bond:0)}
function tension(){return Math.sin((clock-run.land)*ropeRate())}
const drift=()=>run.i>=24&&!(run.shelter>run.i||run.anchor>run.i)&&run.power!=='wind'?Math.sin(run.i*9+1)*43*(run.outfit?.includes('wind')?.5:1)*Math.max(.2,1-perk('wind')/100)*(run.pet==='owl'?1-run.bond*.1:run.pet==='tit'?1-run.bond*.08:1):0;
let keyboard=0;
const flightTime=.53;
const groveAt=i=>run.halla&&([2,7,11,16,23,30,36].includes(fold(i))||Ridge.gate(run,i));
const grove=()=>groveAt(run.i);
const ripe=()=>Math.sin(Math.max(0,clock-run.land-.24)*2.8);
const canPick=()=>Math.abs(ripe())<=.61;

function arrival(){
 const i=run.i+1;
 return pos(i,clock+flightTime);
}
function landingWidth(b){return b.w/2+perk('land')+(run.outfit?.includes('hood')?4:0)+(grip()?assist()*b.w*.115:0)+(run.power==='boots'?14:0)+(Kit.rank('boots')?2+Kit.rank('boots'):0)+(Kit.has('wax')?4:0)}
function feet(){
 const elapsed=clock-run.land;
 if(run.walk)return pos(run.i,clock)+(run.offset||0);
 return pos(run.i,clock)+(run.offset||0)*Math.max(0,1-Math.max(0,elapsed-.12)/.28)**2
}
function inputX(e){return clamp(e.clientX/S-W/2,-190,190)}
function launchOrBuffer(){
 if(fly){queue={...aim,buffered:true,auto:!aim,released:true};aim=null}
 else launch()
}

function target(){
 // Lift pads are timing challenges. Their destination is fixed, including in wind.
 if(lift())return arrival();
 const raw=clamp((aim?.x??keyboard)+drift(),-190,190);
 if(isLight(run.i+1)){
   const beacon=lightX(run.i+1,clock+flightTime);
   if(Math.abs(raw-beacon)<8)return beacon
 }
 const goal=arrival(),delta=raw-goal;
 const next=run.levels[run.i+1];
 const seen=pos(run.i+1,aim?.quick&&!aim.buffered?aim.down??clock:clock);
 if(next.lookout&&aim?.quick&&Math.abs(aim.x-next.lookout.x)<24)return next.lookout.x;
 if(next.fork&&aim?.quick&&Math.abs(aim.x-next.fork)<20)return next.fork;
 if(aim?.quick&&next.bridge&&Math.abs(aim.x-seen-bell(next))<19)return goal+bell(next);
 if(aim?.quick&&next.star){
   const edge=next.star*(next.w/2-11);
   if(Math.abs(aim.x-seen-edge)<=12)return goal+edge
 }
 const friend=rescueAt(run.i+1);
 if(friend&&aim?.quick&&Math.abs(aim.x-seen-friend.offset)<14)return goal+friend.offset;
 // A quick tap on the moving center tracks it. Dragging retains precise edge aim.
 if(aim?.quick&&(next.moving||Ridge.active(run,run.i))&&Math.abs(aim.x-seen)<15)return goal;
 return Math.abs(delta)<7&&next.hz!=='swing'?goal:raw
}
function launch(){
 if(mode!=='play'||fly)return;
 let x=feet(),end=target();Tutorial.launched(aim?.id!=null?!aim.quick:!!aim?.hold);
 if(grip()){
   const u=tension(),b=run.levels[run.i+1];
   end=arrival()+u*b.w*.98;
 }else if(run.walk){
   const far=end;end=Walk.short(end,x);run.short=Math.abs(end-far)>8;
   if(Math.abs(run.offset||0)>12)save.walked=(save.walked||0)+1
 }face=end<x?-1:1;
 fly={x,end,t:0,quick:sprint()&&run.i>0&&clock-run.land<=1.15,fruit:grove()&&canPick(),lift:lift(),rope:grip(),time:clock+flightTime};aim=null;keyboard=0;RangeFx.launch(theme(),x,-run.i*120);ping(67);ping(74,.2,.04,.07)
}
// Keep the final quarter of flight for buffering the next jump.
const sprint=()=>run.patrol&&!run.wol&&!run.jiri&&!run.halla&&!run.seorak;
const bloom=i=>[6,18,28].includes(i);
function glide(x){
 if(!fly||fly.returning||fly.rope||fly.glide||fly.t>=.75)return;
 fly.glide={start:fly.t,old:fly.end,boost:fly.lift?84*fly.t*fly.t:0};
 if(!fly.lift)fly.end+=clamp(x-fly.end,-42,42);
 ping(81,.18,.04);ping(86,.12,.04,.06)
}
function airPosition(k){
 const {x,end,glide:g,rope}=fly;
 const u=g?clamp((k-g.start)/(1-g.start),0,1):0;
 const smooth=u*u*(3-2*u);
 return [x+((g?g.old:end)-x)*k+(g?end-g.old:0)*smooth,
 -120*k+(fly.lift&&!g?84*k*k:(g?.boost||0)*(1-smooth))-(rope?85:([510,185,420,205,375][fly.move]||290))*k*(1-k)-26*Math.sin(u*Math.PI)**2]
}
canvas.onpointerdown=e=>{
 if(Traverse.busy()){
   if((e.isPrimary||Walk.dir())&&e.button===0){canvas.setPointerCapture(e.pointerId);Traverse.down(e.pointerId)}
   return
 }
 // With one thumb on a walking pad, the other hand's touch is not the primary one.
 if(fly?.returning||e.isPrimary===false&&!Walk.dir())return;
 if(mode==='play'&&fly?.lift){
   if(e.button===0)glide(fly.end);
   return
 }
 if(mode==='play'&&fly&&fly.t<.75&&e.button===0){glide(inputX(e));return}
 if(mode!=='play'||(fly&&fly.t<.75)||queue||aim||e.button>0)return;
 unlock();canvas.setPointerCapture(e.pointerId);
 aim={id:e.pointerId,x:inputX(e),origin:inputX(e),startX:e.clientX,startY:e.clientY,down:clock}
};
canvas.onpointermove=e=>{if(aim?.id===e.pointerId)aim.x=inputX(e)};
canvas.onpointerup=e=>{
 if(Traverse.busy()){Traverse.up(e.pointerId);return}
 if(aim?.id!==e.pointerId)return;
 if(e.clientY<0||e.clientY>innerHeight||e.clientX<0||e.clientX>innerWidth){aim=null;return}
 canvas.onpointermove(e);
 if(!fly&&aim.startY!=null&&Moves.use(e.clientX-aim.startX,e.clientY-aim.startY))return;
 aim.quick=clock-aim.down<.21&&Math.abs(aim.x-aim.origin)<8;
 launchOrBuffer()
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(Traverse.busy())Traverse.up(e.pointerId,true);if(aim?.id===e.pointerId)aim=null};
addEventListener('keyup',e=>{if(e.code==='Space'&&Traverse.busy())Traverse.up('key')});
addEventListener('keydown',e=>{
 if(Traverse.active()){
   if(Traverse.walking()&&Walk.press(e))return;
   if(e.code==='Escape'&&!e.repeat){e.preventDefault();Traverse.back()}
   if(e.code==='Space'&&Traverse.busy()){e.preventDefault();if(!e.repeat)Traverse.down('key')}
   return
 }
 if(mode==='camp'&&e.code==='Space'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)Camp.act('strike');return}
 if(mode==='play'&&/^Digit[123]$/.test(e.code)){if(!e.repeat)Kit.use(+e.code.at(-1)-1);return}
 if(e.target.closest?.('button')&&e.code==='Space')return;
 if(e.code==='Escape'&&['pause','play','confirm'].includes(mode)){gameBack();return}
 // Arrows walk; in the air they still correct the jump, and after A they still move the aim.
 if(Walk.active()&&!aim&&!(fly&&fly.t<.75)&&!e.target.closest?.('button')&&Walk.press(e))return;
 if(fly?.returning)return;
 if(mode==='play'&&fly?.lift){
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)glide(fly.end)}
   return
 }
 if(mode==='play'&&fly&&fly.t<.75&&e.code==='Space'&&bloom(run.i)){
   e.preventDefault();if(!e.repeat)glide(fly.end);return
 }
 if(mode==='play'&&fly&&fly.t<.75&&!e.repeat&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();glide(fly.end+(e.key==='ArrowLeft'?-20:20));return
 }
 if(mode!=='play'||(fly&&fly.t<.75)||queue||aim?.id!=null)return;
 
 if(e.code==='KeyF'&&!e.repeat&&!fly&&run.levels[run.i+1]?.lookout){
   unlock();aim={x:run.levels[run.i+1].lookout.x,quick:true};launch();return
 }
 if(e.code==='KeyE'&&!e.repeat&&!fly){unlock();Moves.use();return}
 if(e.code==='KeyB'&&!fly&&run.levels[run.i+1]?.bridge){aim={x:arrival()+bell(run.levels[run.i+1])-drift()};launch();return}
 if(e.code==='KeyH'&&!fly&&run.levels[run.i+1]?.fork){
   keyboard=run.levels[run.i+1].fork-drift();aim={x:keyboard};return
 }
 if(e.code==='KeyA'&&!fly&&!grip()){
   keyboard=clamp(Hazard.auto()-drift(),-190,190);aim={x:keyboard,hold:true};return
 }
 if(e.code==='Space'){e.preventDefault();if(!e.repeat){
   unlock();
   if(!aim&&!fly&&!grip()&&!lift()){keyboard=clamp(Hazard.auto()-drift(),-190,190);aim={x:keyboard}}
   launchOrBuffer()
 }}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();keyboard=clamp(keyboard+(e.key==='ArrowLeft'?-10:10),-185,185);aim={x:keyboard,hold:true}}
});
function blurGame(){Walk.clear();if(Traverse.busy())Traverse.pause();if(mode==='play')screens('pause')}
addEventListener('pagehide',blurGame);addEventListener('blur',blurGame);document.onvisibilitychange=()=>{if(document.hidden){blurGame();ac?.suspend()}else if(!Ads.quiet)ac?.resume()};
function message(t){toast=clock+.82;document.querySelector('#tip').textContent=t}
function finish(win){
 const a=run;if(a.done)return;a.done=true;Ads.played();
 delete save.trip;
 a.reward=win?a.nuts+(a.pet==='bear'?5*a.bond:0)+(a.wol?30:a.jiri?38:a.halla?32:a.seorak?24:8)+(save.hut===3?10:0):Math.floor(a.nuts/2);
 if(win&&a.day){
   const best=save.daily?.day===a.day?save.daily.score:0;
   if(!best){a.reward+=20;a.firstDaily=true}
   save.daily={day:a.day,score:Math.max(best,a.score)}
 }
 if(win&&a.rescued?.length===3){
   a.reward+=15;
   save.patrolFlags=(save.patrolFlags||0)|(a.wol?16:a.jiri?8:a.halla?4:a.seorak?2:1)
 }
 if(win&&a.patrol){
   const id=course(a),m=save.medals??=[0,0,save.citrusBest||0,save.honeyBest||0,0];
   const value=Math.min(badges[id][2],a.halla?a.citrus:a.jiri?a.honey:a.feat||0);
   const tiers=n=>[.3,.65,1].filter(q=>n>=Math.ceil(q*badges[id][2])).length;
   const extra=Math.max(0,tiers(value)-tiers(m[id]))*20;
   a.reward+=extra;m[id]=Math.max(m[id],value);
   a.mark=badgeLine(id,value)+(extra?' · 첫 달성 +'+extra:'')
 }
 if(win&&a.steep){a.reward+=40;save.steepWins=(save.steepWins||0)|1<<course(a);a.mark='▲ '+Relay.say('험한 길 완등','Steep trail cleared','险路登顶')+' · +40<br>'+(a.mark||'')}
 if(win&&a.heat){a.reward+=8*a.heat;a.mark=heatName(a.heat)+' '+Relay.say('완등','cleared','登顶')+' · +'+8*a.heat+'<br>'+(a.mark||'')}
 if(a.plan&&!a.day)(save.heat??={})[course(a)]=clamp(heat(course(a))+(win?1:-1),0,3);
 if(win&&a.plan&&!a.day)(save.ranks??={})[course(a)]=Math.max(cleanRank(a),save.ranks?.[course(a)]??0);
 if(win&&a.ridge)Ridge.finish(a);
 if(win&&a.sky){
   const id=course(a),records=save.sky??={},old=records[id]||0,n=a.stars||0;
   const bonus=(old<6&&n>=6?40:0)+(old<8&&n===8?30:0);
   records[id]=Math.max(old,n);
   a.reward+=bonus;
   a.mark='★ 별길 '+n+'/8 · '+(n===8?'전부 수집':n>=6?'성공':'다음 목표 6개')+(bonus?' +'+bonus:'')+'<br>'+a.mark
 }
 if(win&&a.leg!=null)Lantern.finish(a);
 if(win)Relay.finish(a);
 Tour.finish(a,win);
 a.reward+=Math.round(a.reward*perk('nut',a)/100);
 save.nuts+=a.reward;
 if(win){
   if(a.wol)save.wolWins=(save.wolWins||0)+1;
   if(a.jiri){save.jiriWins=(save.jiriWins||0)+1;save.honeyBest=Math.max(save.honeyBest||0,a.honey)}
   if(a.halla){save.hallaWins=(save.hallaWins||0)+1;save.citrusBest=Math.max(save.citrusBest||0,a.citrus)}
   if(a.seorak)save.seorakWins=(save.seorakWins||0)+1;
   if(a.night)save.lights=Math.max(save.lights||0,a.lights);
   save.wins++;save.guided=true;save.stars=(save.stars||0)+(a.stars||0);save.best=Math.max(a.score,save.best);
   if(a.bird)save.bird=true;
   save.flags=[...new Set([...save.flags,a.route==='forest'?0:1,...(a.misses?[]:[2]),...(a.flowers===3?[3]:[])])];
   Journal.capture(a);
   save.records.unshift((a.wol?'월출 ':a.jiri?'지리 ':a.halla?'한라 ':a.seorak?'설악 ':a.night?'달빛 ':a.day?'도전 ':'북한 ')+new Date().toLocaleDateString('ko-KR')+' · '+a.score+'점');save.records.length=Math.min(4,save.records.length);
   [72,76,79,84].forEach((n,i)=>ping(n,.6,.08,i*.14));
 }
 if(a.plan&&!a.day&&!a.first&&!a.steep){const r=save.reach??={},k=course(a);a.reach=r[k]||0;r[k]=Math.max(a.reach,win?topStep(a):a.i)}
 if(a.plan&&!a.day&&!a.first){const l=save.losses??={};l[course(a)]=win?0:Math.min(3,(l[course(a)]||0)+1)}
 Quests.finish(a,win);Village.finish(a,win);store();Metrics.hike(win?'win':'lost',a);screens(win?'win':'lost')
}
// Back to the last rest stop with so many hearts.
function toCamp(a,hp){
 const at=Ridge.active(a,a.i)?Ridge.base(a):a.long&&a.i>=42?a.i-(a.i-24)%18:a.i>=24?24:12;
 if(at===Ridge.base(a))a.seals=0;
 Object.assign(a,{camped:true,hp,rope:Math.max(1,a.rope),i:at,cam:at,land:clock,tide:at-Hazard.tune.lead,hazard:''});
 return at
}
const extra=a=>a.saved?5:3;
function rescued(a){
 const hp=extra(a);a.saved=(a.saved||0)+1;Object.assign(a,{hp,rope:Math.max(1,a.rope),cam:a.i,land:clock,offset:0,hazard:''});if(a.tide!=null)a.tide=Math.min(a.tide,a.i-Hazard.tune.lead);RangeFx.reset();ping(76,.2);ping(83,.3,.05,.1);
 screens('play');RangeFx.heading(Relay.say('다시 힘을 냈어요','Back on your feet','重新振作'),height(a.i)+' m · ♥ '+hp)
}
const struck=['rock','cone','tide'];
function miss(why=''){
 if(Tutorial.caught(why))return;
 const a=run;Metrics.missed(why);RangeFx.fall(fly?fly.end:feet(),-(a.i+(fly?1:0))*120);if(grip())a.slips=(a.slips||0)+1;aim=null;a.combo=0;a.misses++;a.offset=0;a.land=clock;a.hurt=clock;fly=null;
 // Being struck always costs one health. The rope catches falls, one rope each; without a rope a fall costs one health.
 const caught=a.rope>0&&!struck.includes(why),blocked=!caught&&(why==='rock'||why==='cone')&&a.guard>0;if(caught)a.rope--;else if(blocked)a.guard--;else a.hp--;
 const cost=caught?Relay.say('안전줄 −1','Rope −1','安全绳 −1'):blocked?Relay.say('막았어요!','Blocked!','挡住了！'):Relay.say('체력 −1','Health −1','体力 −1');
 delete a.cone; // a full warning before the next pinecone
 RangeFx.pop(cost,feet(),-a.i*120-74,caught||blocked?'#8fe9ff':'#ff8f7d',17,'cost');
 ping(41,.4);
 if(!a.hp&&perk('phoenix',a)&&!a.risen){
   a.risen=1;a.hp=2;screens('play');RangeFx.heading(Relay.say('봉황이 일으켜 줬어요','The phoenix lifts you up','凤凰救起了你'),'♥ 2');[72,79,84,91].forEach((n,i)=>ping(n,.4,.06,.09*i));return
 }
 // One second chance from the last camp, so a late fall does not mean climbing everything again.
 if(!a.hp&&a.plan&&!a.steep&&!a.camped&&a.i>=12){
   const at=toCamp(a,2);
   screens('play');RangeFx.heading(Relay.say('야영지에서 다시','Back at camp','从营地再出发'),a.long&&!Ridge.active(a,at)?Relay.say('다음 쉼터까지 마지막 기회예요','Last chance before the next rest stop','到下个休息处前的最后机会'):Relay.say('이번 산행의 마지막 기회예요','Last chance on this hike','本次登山的最后机会'));return
 }
 if(!a.hp&&!a.plan&&a.ridge&&!a.sky&&a.i>=24&&!a.evacuated&&!Journal.wins()[course(a)]){
   a.evacuated=true;a.hp=1;a.rope=1;screens('play');message('첫 완등 지원 · 체력 1, 안전줄 1');return
 }
 // With every free chance used, an ad may bring more, twice a hike at most.
 if(!a.hp&&(a.saved||0)<2&&Ads.can(false)){Ads.clear();screens('spent');return}
 if(!a.hp)return finish(false);
 screens('play');message((why&&Hazard.reason(why)?Hazard.reason(why)+' · ':'')+cost)
}
function update(dt){
 const a=run;clock+=dt;if(a.relay)a.relay.elapsed+=dt;
 if(a.cam<a.i)a.cam=a.i-Math.max(0,1-(clock-a.land)/.24)**3;
 if(!fly){
   if(!(a.juice>a.i||a.anchor>a.i)&&a.levels[a.i].crack&&clock-a.land>limit()){a.levels[a.i].crack=false;miss(a.plan?'slow':'')}
   else if(Hazard.tick(dt))miss('tide');
   else{const why=Walk.tick(dt);if(why)miss(why)}
   return;
 }
 if(fly.returning){
   fly.t=Math.max(0,fly.t-dt/.29);
   if(!fly.t){fly=null;a.land=clock;a.offset=0;if(!save.liftLearned)message('두 번 탭 또는 스페이스 두 번')}
   return
 }
 if(fly.lift&&!fly.glide){
   fly.t=Math.min(.44,fly.t+dt/flightTime);
   fly.elapsed=(fly.elapsed||0)+dt;
   if(fly.elapsed>=1.45){fly.returning=true;aim=queue=null;ping(53)}
   return
 }
 fly.t=Math.min(1,fly.t+dt/flightTime);if(fly.t<1)return;
 const i=a.i+1,b=a.levels[i];
 const ridge=Ridge.active(a,a.i);
 const discovery=Lookouts.visit(a,b,fly.end);
 const honey=b.fork&&Math.abs(fly.end-b.fork)<=28+(a.power==='boots'?6:0);
 if(honey){
   b.x=b.fork;b.w=56;b.crack=true;if(!ridge)a.honey++;a.score+=400;a.nuts+=6;ping(95,.35)
 }
 const x=pos(i,fly.time),err=Math.abs(x-fly.end),trap=Hazard.trap(b,i);
 if(trap||err>landingWidth(b))return miss(trap||(a.short?'short':!fly.rope&&!fly.lift&&Math.abs(drift())>20?'wind':''));
 if(fly.lift&&!save.liftLearned){save.liftLearned=true;store()}
 const soaring=fly.lift&&fly.elapsed>=.12&&fly.elapsed<=.48;
 if(soaring){a.shelter=i+3;a.calm=i+3;a.score+=180;a.nuts+=2;ping(89)}
 const fast=fly.quick&&err<14;
 const rang=b.bridge&&Math.abs(fly.end-x-bell(b))<=14;
 if(rang){a.score+=400;a.nuts+=5;ping(88,.6);ping(95,.5,.04,.15)}
 if(!ridge&&(fast||soaring||rang))a.feat=(a.feat||0)+1;
 if(sprint())a.chain=fast?(a.chain||0)+1:0;
 if(fast){a.score+=100;a.nuts++;if(a.chain%3===0){a.score+=300;a.nuts+=3;ping(96)}}
 if(!ridge&&honey&&a.honey%2===0){b.crack=false;a.wood++;a.ore++;ping(87)}

 const picked=fly.fruit;
 if(picked){if(!ridge)a.citrus++;a.juice=i+3;if(!ridge&&a.citrus%3===0&&a.rope<climbs.ropes)a.rope++;a.nuts+=4;a.score+=250;ping(94)}
 const caughtLight=isLight(i)&&Math.abs(fly.end-lightX(i,fly.time))<=12;
 if(caughtLight){a.lights++;a.nuts+=3;a.score+=250;ping(87,.36,.06);ping(94,.42,.05,.09)}
 const flower=fly.glide&&bloom(a.i);
 if(flower){a.flowers=(a.flowers||0)+1;a.nuts+=a.season===0?7:5;a.score+=200;ping(93,.25,.05,.1)}
 const friend=rescueAt(i),saved=friend&&(a.magnet>=i||Math.abs(fly.end-x-friend.offset)<=friend.radius);
 if(saved){
   a.rescued.push(friend.id);a.score+=350;a.nuts+=4;
   ping(84,.22,.06);ping(91,.35,.05,.12)
 }
 if(fly.move!=null)Moves.landed(a,b);
 const seal=Ridge.hit(a,a.i,[fast,soaring,picked,honey,rang][course(a)]);
 const buffered=queue||aim;
 a.offset=clamp(fly.end-x,-b.w/2+5,b.w/2-5);
 const held=a.rope;fly=null;a.slips=0;a.i=i;a.land=clock;
 const star=b.star&&(a.magnet>=i||Math.abs(a.offset-b.star*(b.w/2-11))<=9+(a.outfit?.includes('star')?7:0)+(a.pet==='fox'?3*a.bond:0)+perk('star'));
 if(star){a.nuts+=perk('starNut');a.stars=(a.stars||0)+1;a.score+=300;a.nuts+=(a.weather===2?6:3)+(Kit.has('map')?5:0);ping(91,.36,.08,.09)}
 const perfect=err<14+(a.outfit?.includes('cap')?3:0)+perk('precise')||star||saved||rang||caughtLight;a.combo=perfect?a.combo+1:0;a.max=Math.max(a.max,a.combo);
 a.score+=100+(perfect?50+10*a.combo:0);
 if(a.outfit?.includes('jade')&&saved)a.nuts+=2;
 if(a.outfit?.includes('coal')&&i%24===0)a.ore+=2;
 if(a.outfit?.includes('crown')&&star)a.score+=150;
 if(a.outfit?.includes('hawk')&&perfect)a.score+=35;
 if(a.outfit?.includes('comet'))a.score+=30;
 if(a.outfit?.includes('aurora')&&a.combo&&a.combo%4===0)a.rope++;
 a.nuts+=(a.power==='bag'?2:a.route==='cliff'&&i<=24?2:1)+(perfect?1:0);
 if(perfect&&a.combo%5===0)a.nuts+=perk('streak');
 if(rest(i)||i===12||i===24)a.nuts+=perk('camp');
 if(b.bird){a.bird=true;a.rope++}
 Relay.landing(a);
 const event=a.leg!=null?Lantern.land(a,b,perfect):"";
 const material=Village.landed(a);
 RangeFx.land(theme(a,i),x+a.offset,-i*120,{precise:perfect,streak:a.combo,star,friend:saved,ring:picked||rang||soaring||honey||flower,label:Relay.say('정중앙','Perfect','完美')});
 ping(72+Math.min(a.combo,12));
 const every=a.plan?climbs.every:5;
 if(perfect&&a.combo%every===0)a.rope++;
 const spare=a.tough!=null?Math.max(0,a.rope-Math.max(a.steep?2:a.plan?climbs.cap:climbs.ropes,held)):0;
 if(spare){a.rope-=spare;a.nuts+=3*spare}
 if(i===topStep()){a.cam=i;return a.ridge?screens('boss'):finish(true)}
 if(rest(i)){if(a.hp<full(a))a.hp++;if(a.rope<3)a.rope++;a.camped=false}
 screens(i===12?'path':i===24?'power':rest(i)?'rest':'play');
 if(mode==='play'){
   if(run.guide){Tutorial.landed();return}
   Hazard.landed();
   const streak=perfect&&a.combo%every===0;
   if(streak)ping(88,.38,.06,.1)
   const special=star?(a.relay?'★ −2s · +300':'별 +300점'):streak?(spare?'안전줄 가득 · 도토리 +3':'안전줄 +1'):b.bird?'박새 · 안전줄 +1':'';
   message(event||discovery||(seal?Ridge.titles[course(a)]+' '+a.seals+'/6 · +450': [rang?'풍경종 '+a.feat+'/10 · +400':'',soaring?'3칸 순풍 · +180':fast&&a.chain%3===0?'속공 ×'+a.chain+' · +400':'',honey?(a.honey%2?'벌꿀 +400 · 바로 점프!':'발판 고정 · 목재와 광석 +1'):'',picked?'감귤 '+a.citrus+'/7 · '+(a.citrus%3?'3칸 붕괴 방지':'안전줄 +1'):'',saved?'구조 '+a.rescued.length+'/3 · +350점':'',caughtLight?'반딧불 +250':'',flower?'꽃길 '+a.flowers+'/3 · 도토리 +'+(a.season===0?7:5):'',material,special].filter(Boolean).join(' · ')||''));
   if(buffered&&!grip()&&!lift()){aim=buffered;if(buffered.auto)aim={x:Hazard.auto()-drift()};if(buffered.released)launch()}
 }
}
const ink='#172439',cream='#fff1b9';
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function text(t,x,y,size,col=cream,stroke=4){
 t=Locale.tr(t);
 c.font='bold '+size+'px g,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle=ink;
 if(stroke)c.strokeText(t,x,y,Math.max(80,W-24));c.fillStyle=col;c.fillText(t,x,y,Math.max(80,W-24))
}
function scene(k){
 const w=bg.naturalWidth/2,h=bg.naturalHeight/2;
 if(w&&bg.complete){
   const s=Math.max(W/(w-6),H/(h-6)),dw=(w-6)*s;
   c.drawImage(bg,3,3,w-6,h-6,(W-dw)*(.33+.012*k+.12*Math.sin(now*.08)),0,dw,s*(h-6))
 }
 drawLandmarks(c,W,H,k,now,mode);
 const g=c.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'#09263952');g.addColorStop(.4,'#cceedd05');g.addColorStop(1,'#092638bb');
 c.fillStyle=g;c.fillRect(0,0,W,H);
 // Ridge light shifts with elevation, independently of camera speed.
 if(k>10){
   c.save();c.globalAlpha=clamp((k-10)/16,0,1)*.38;
   const glow=c.createLinearGradient(0,0,W,H);
   glow.addColorStop(0,'#ffcb65');glow.addColorStop(.42,'#ee8c56');glow.addColorStop(.85,'#493e81');
   c.fillStyle=glow;c.fillRect(0,0,W,H);c.restore()
 }
 if(k>23){
   c.save();c.globalAlpha=.5;
   for(let j=0;j<14;j++){
     const x=(W+140)*(1-((now*.33+j*.163)%1))-70;
     box(x,(j*133+Math.round(k*38))%H,12+j%6*7,2,'#fffce5')
   }
   c.restore()
 }
 for(let i=0;i<40;i++){
   const x=(i*127+now*(15+i%12))%W,y=(i*139+now*23+k*36)%H;
   box(x,y,5,3,'#ff9cae');box(x+2,y-2,4,3,'#ffe4df')
 }
}

function squirrel(x,y,h,pose='idle',rot=0,phase=0,spin=0){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);
 const k=pose==='idle'?Math.sin(now*4)*.025:0;
 const eq=Traverse.active()?Traverse.game?.a.outfit:mode==='home'?Outfit.load():run?.outfit;
 if(eq?.includes('comet')&&pose==='jump'){
   for(let i=0;i<8;i++)box(-h*(.5+i*.09),-h*.54+8*Math.sin(now*7+i),5-i*.35,5-i*.35,i%2?'#fffac8':'#d8a1ff')
 }
 if(TrailSquirrel.ready())TrailSquirrel.draw(c,0,0,h,pose,now,eq,{rot,spin,sx:1,sy:1+k,phase});
 c.restore()
}
// What the hiker shows while standing: trouble first, then feelings, then small habits.
function stance(a,elapsed){
 if(aim)return 'aim';
 const hurt=clock-a.hurt;if(hurt<.45)return 'hurt';
 if(elapsed<.2)return 'land';
 const busy=Walk.active()?Walk.pose():'';if(busy)return busy;
 if(hurt<1.5)return 'sad';
 if(a.combo&&elapsed<.75)return 'proud';
 const b=a.levels[a.i];
 if(b.crack&&!(a.juice>a.i||a.anchor>a.i)&&limit()-elapsed<.6||a.tide!=null&&!a.first&&a.i>=4&&a.i-a.tide<1.1)return 'scared';
 return TrailSquirrel.habit(elapsed,a.i)
}
// Pose, lean, phase and spin in the air: long jumps stretch out, a hot streak earns a somersault.
function airborne(f,k,combo){
 const lean=.32*k-.16;
 if(f.rope)return ['run',-.17,k];if(f.glide)return ['glide',lean,k];
 if(combo>=3&&combo%2&&!f.lift&&k>.16&&k<.84)return ['tuck',0,k,(k-.16)/.68*Math.PI*2];
 return [Math.abs(f.end-f.x)>112?'leap':'jump',lean,k]
}
function bird(x,y){
 const v=y+Math.sin(now*6)*4;
 box(x-14,v,21,10,ink);box(x-5,v-9,12,12,ink);box(x+4,v-6,3,3,'white');box(x+7,v-2,5,3,'#ffbd34');box(x-8,v+3,13,6,'#ffdf66');box(x-16,v-3+Math.sin(now*18)*5,13,8,'#76a5ac')
}
// Life around the title: campfire, sleepy friends, birds and drifting light.
function campsite(y){
 const dark=c.createLinearGradient(0,y+20,0,H);dark.addColorStop(0,'#0a1b3000');dark.addColorStop(1,'#0a1b30d0');
 c.fillStyle=dark;c.fillRect(-W/2,y+20,W,H-y-20);
 for(let i=0;i<5;i++){
   const x=((now*(17+i*3)+i*131)%(W+120))-W/2-60,v=H*(.41+i%3*.024)+Math.sin(now*1.3+i)*6,f=Math.sin(now*9+i*2)>0?-4:3;
   box(x,v,4,2,'#1b3a55');box(x-5,v+f,5,2,'#1b3a55');box(x+4,v+f,5,2,'#1b3a55')
 }
 const fx0=122,flick=Math.sin(now*11)+Math.sin(now*17.3);
 const warm=c.createRadialGradient(fx0,y-14,3,fx0,y-14,74+flick*3);
 warm.addColorStop(0,'#ffc65a70');warm.addColorStop(1,'#ff8a3000');c.fillStyle=warm;c.fillRect(fx0-80,y-94,160,96);
 box(fx0-15,y-7,30,6,ink);box(fx0-13,y-6,26,3,'#8a4a2c');box(fx0-9,y-10,18,5,ink);box(fx0-7,y-9,14,3,'#b0683a');
 for(let j=0;j<9;j++){const h=[7,13,19,24,27,22,17,12,6][j]+Math.sin(now*13+j*1.9)*4;box(fx0-9+j*2,y-9-h,3,h,'#ff6a2c');box(fx0-9+j*2,y-9-h*.66,3,h*.66,'#ffb52e');if(j>1&&j<7)box(fx0-9+j*2,y-9-h*.34,3,h*.34,'#fff3b0')}
 for(let j=0;j<7;j++){const u=(now*.42+j*.143)%1;box(fx0+Math.sin(now*2+j*2)*11,y-30-u*76,3,3,u<.6?'#ffd45acc':'#ff8a4a66')}
 drawFriend(c,'hare',160,y-15,36,now,-1);
 drawFriend(c,'tit',-91,y-112+Math.sin(now*2)*1.5,27,now,1);
}
function home(photo){
 if(!photo&&mode!=='home')return;
 if(photo&&run.night)moonlight();
 // On short phones the menu reaches higher, so the camp stands on top of it.
 const foot=photo||innerHeight<=530?null:ui.querySelector('#foot'),y=foot?Math.min(H*.677,foot.getBoundingClientRect().top/S-4):H*.677;
 pine(-162,y,1.67);pine(165,y,1.32);
 rock(0,y,410,0);
 if(!photo)cabin(-91,y);else{box(-126,y-139,75,140,ink);box(-121,y-134,65,134,'#44546a');if(save.lang==='en')text('PEAK',-89,y-70,19);else [...Locale.tr(run.wol?'천황봉':run.jiri?'천왕봉':run.halla?'백록담':run.seorak?'대청봉':'백운대')].forEach((t,i)=>text(t,-89,y-103+29*i,22));text(run.wol?'809 m':run.jiri?'1915 m':run.halla?'1947 m':run.seorak?'1708 m':'836 m',-89,y-12,14)}
 if(!photo)Lantern.display(y);
 if(!photo)campsite(y);
 const hop=photo?0:clamp((now-homeAt)/.5,0,1),lift0=photo||hop===1?0:Math.sin(hop*Math.PI)*46;
 face=1;squirrel(photo?48:38-70*(1-(photo?1:hop)),y-3-lift0,113,photo?'cheer':hop<1?'jump':now-homeAt<1.5?'cheer':TrailSquirrel.habit(now-homeAt),0,hop<1?hop:now%1);
 if(!photo)Heroes.place(innerWidth/2+38*S,(y-3-113*1.12)*S,y*S);
 if(!photo)Village.villageArt(y);Village.follow(photo?run:{pet:save.pet},82,y-12,-1,now);Legends.follow(photo?run.legend:save.legend,-42,y-62,1,now,58);
 text(photo?(run.night?'달빛 백운대 · 반딧불 '+run.lights+'/9':run.wol?'월출산 · 천황봉':run.jiri?'지리산 · 천왕봉':run.halla?'한라산 · 백록담':run.seorak?'설악산 · 대청봉':'북한산  ·  백운대'):'',0,H*.169,20);
 const g=c.createLinearGradient(0,H*.195,0,H*.32);
 g.addColorStop(0,'#ffffde');g.addColorStop(.57,'#ffde52');g.addColorStop(1,'#ff8725');
 const title=photo?'완등!':'산행 2';
 const size=!photo&&save.lang==='en'?Math.min(68,W/7):82;
 if(!photo&&innerHeight<650)c.translate(0,15);
 // The logo drops in, settles, then catches the light every few seconds.
 const d=now-homeAt,fall=photo||d>.7?0:-((1-Math.min(1,d/.42))**2)*H*.3-(d>.42?Math.sin((d-.42)/.28*Math.PI)*9:0),logo=Math.max(H*.318,W<900&&H>520?182:0),tag=logo+H*.059,ty=logo+fall;
 text(title,0,ty+11,size,'#4a1f2c',16);text(title,0,ty+7,size,'#9e4226',12);text(title,0,ty,size,g,7);
 const sweep=(now-homeAt)%4.6-1;
 if(!photo&&sweep>0&&sweep<1){
   const u=-190+sweep*380,shine=c.createLinearGradient(u-34,-18,u+34,18);
   shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#ffffffe8');shine.addColorStop(1,'#ffffff00');
   text(title,0,ty,size,shine,0)
 }
 if(!photo){box(-104,tag-19,208,27,'#0d2a40d8');box(-100,tag-21,200,2,'#ffd77a');box(-100,tag+8,200,2,'#ffd77a')}
 text(photo?Journal.label(run)+' · '+new Date().toLocaleDateString('ko-KR'):'다람쥐의 작은 모험',0,tag,18,cream,4);
}
const isLight=i=>run.night&&[2,5,10,14,17,22,26,33,36].includes(i);
function lightX(i,t){
 return pos(i,t)+(run.levels[i].w/2-14)*Math.sin(i*3.1+t*1.55)
}
function moonlight(){
 const shade=c.createLinearGradient(0,0,0,H);
 shade.addColorStop(0,'#080f39ed');shade.addColorStop(.42,'#1a215ba8');shade.addColorStop(1,'#081632d6');
 c.fillStyle=shade;c.fillRect(-W/2,0,W,H);
 const mx=-W*.31,my=H*.225;
 const halo=c.createRadialGradient(mx,my,5,mx,my,85);
 halo.addColorStop(0,'#fffbd094');halo.addColorStop(1,'#88d3ff00');
 c.fillStyle=halo;c.fillRect(mx-86,my-86,172,172);
 for(let j=-10;j<=10;j++){
   const w=Math.round(Math.sqrt(110-j*j))*2;
   box(mx-w,my+j*2,w*2,2,j>5?'#ffd893':'#fff7c6')
 }
 for(let j=0;j<72;j++){
   const x=(j*173%W)-W/2,y=(j*131%H);
   if(y<H*.44){box(x,y,2,2,'#cfe9ff');if(Math.sin(now*2+j)>.88){box(x-2,y,6,1,cream);box(x,y-2,1,6,cream)}}
   else{const u=x+14*Math.sin(j+now),v=y+22*Math.cos(now*.6+j);box(u-2,v-2,6,6,'#9affaf33');box(u,v,2,2,'#ccff90')}
 }
}
function play(){
 const a=run,base=H*.735,yp=i=>base-(i-a.cam)*120;
 box(-W/2,0,W,H,'#16355b33');
 if(a.night)moonlight();
 if(a.leg!=null)Lantern.sky(a);
 Lookouts.summitSky(a);
 drawFlanks(a);
 for(let i=Math.max(0,Math.floor(a.cam)-3);i<a.levels.length;i++){
   const b=a.levels[i],x=pos(i,clock),y=yp(i);if(y<-80)break;
   if(Hazard.hidden(i)){Hazard.veil(i,y);continue}
   c.globalAlpha=Hazard.fade(i);
   Ridge.flag(a,i,x,y);
   if(b.bridge){
     for(let d of [-1,1]){
       c.beginPath();c.moveTo(x+d*48,y-7);c.quadraticCurveTo(x+d*120,y-5,d*W/2,y-56);
       c.strokeStyle='#482444';c.lineWidth=5;c.stroke();c.strokeStyle='#ec7750';c.lineWidth=2;c.stroke()
     }
     box(x-52,y,104,18,ink);
     for(let j=-50;j<50;j+=10){box(x+j,y+1,9,13,'#b84238');box(x+j,y+1,9,4,'#ff9970')}
     if(i>a.i){
       const u=x+bell(b);
       box(u-15,y-37,30,35,'#ffe67538');
       box(u-4,y-37,8,8,ink);box(u-2,y-35,4,4,cream);
       for(let d of [-1,1])box(u+15*d,y-25+3*Math.sin(now*7),3,7,cream);
       box(u-10,y-4,20,5,'#ffe868');box(u-11,y-19,22,6,ink);box(u-8,y-31,16,14,ink);
       box(u-6,y-29,12,13,'#ffbb29');box(u-9,y-18,18,3,cream);box(u-2,y-13,5,5,'#ffbf17')
     }
   }else rock(x,y+(i===a.i&&!fly?RangeFx.dip():0),b.w,i,(a.juice>i||a.anchor>i)&&b.crack?{...b,crack:false}:b);
   c.globalAlpha=1;if(b.hz){Hazard.draw(a,b,i,x,y);Walk.ground(a,b,i,x,y)}
   if(b.amber)box(x-b.w/2,y-4,b.w,5,'#ff9c45');
   if(b.moon&&i>a.i)text('☽',x+22,y-46,21,'#fff7a1');
   if(b.scenicPath){
     for(let n=-1;n<=1;n++)box(x+12*n-3,y+10,6,5,'#ffdf80')
   }
   if(lift(i)&&i===a.i){
     for(let j=0;j<3;j++){
       const h=(clock*63+j*17)%51;
       for(let d=-4;d<=4;d++)box(x+face*36+d*3-2,y-h-16+Math.abs(d)*2,4,4,'#16334f');
       for(let d=-3;d<=3;d++)box(x+face*36+d*3-1,y-h-15+Math.abs(d)*2,3,3,'#81fffa')
     }
   }
   // Rewards and the hiker's gaze would give a false ledge away.
   if(i>a.i&&b.hz!=='fake'){
     if(b.lookout)Lookouts.draw(a,b,y);
     if(b.fork){
       const u=b.fork;
       rock(u,y,56,i,{crack:true});
       box(u-13,y-30,26,27,ink);box(u-10,y-28,20,23,'#e27a20');box(u-8,y-24,16,12,'#ffcf38');
       box(u-14,y-35,28,8,ink);box(u-12,y-33,24,4,'#ffac47');
       box(u-4,y-21,8,6,cream);box(u-22,y-2,44,4,'#ffac47')
     }
     box(x-13,y-3,26,5,'#ffc43e');box(x-9,y-3,18,2,cream);
     const v=y-34+Math.sin(now*5+i)*3;
     if(b.moving&&!(a.plan&&a.tough)&&i===a.i+1&&!aim&&!fly&&!grip()){
       const dest=arrival();
       box(dest-8,y+7,16,5,ink);box(dest-6,y+8,12,3,'#74ffdb')
     }
     if(b.star){
       const sx=x+b.star*(b.w/2-11);
       if(a.sky){
         const r=15+Math.round(Math.sin(clock*5)*3);
         for(const d of [-1,1]){
           box(sx+d*r-1,y-13,3,3,'#fff2a0');box(sx-1,y-12+d*r,3,3,'#fff2a0')
         }
       }
       text('★',sx,y-12,22,'#ffe135',4);
     }
     const friend=rescueAt(i);
     if(friend){
       const u=x+friend.offset;
       box(u-friend.radius-2,y-5,2*friend.radius+4,8,ink);
       box(u-friend.radius,y-3,2*friend.radius,5,'#6dffb4');
       drawFriend(c,friend.id,u,v+10,39,now,friend.offset>0?-1:1);
       box(u-9,v-27,18,17,ink);box(u-7,v-25,14,13,'#ff755a');
       box(u-1,v-24,3,6,cream);box(u-1,v-16,3,2,cream)
     }else if(isLight(i)){
       const lx=lightX(i,fly&&i===a.i+1?fly.time:clock+flightTime);
       c.beginPath();c.arc(lx,y-13,12,0,Math.PI*2);c.fillStyle='#003244dc';c.fill();c.strokeStyle='#6fffa3';c.lineWidth=3;c.stroke();
       const wing=4+Math.round(Math.sin(now*19)*2);
       box(lx-8,y-14-wing,6,wing,'#ceffff');box(lx+2,y-14-wing,6,wing,'#ceffff');
       box(lx-3,y-16,6,8,'#eaff53');box(lx-12,y-4,24,4,'#79ffb8')
     }
     else if(bloom(i-1)){
       for(let j=0;j<5;j++){
         const angle=j*1.257+now*.45;
         box(x-6+Math.cos(angle)*8,v-6+Math.sin(angle)*8,12,12,'#6b254b');
         box(x-4+Math.cos(angle)*8,v-4+Math.sin(angle)*8,8,8,'#ff9bc6')
       }
       box(x-4,v-4,8,8,'#ffe353')
     }
     else if(b.bird)drawFriend(c,'tit',x,v,35,now,1);
     else if(Village.rewardAt(i)){
       const wood=Village.rewardAt(i)==='wood';
       box(x-13,v-9,26,18,ink);box(x-10,v-7,20,13,wood?'#ae5928':'#6d91bc');
       box(x-8,v-5,15,4,wood?'#ffcb69':'#c2f5ff');
       if(wood)box(x-10,v-6,4,12,'#ffe296');else box(x-4,v-11,10,6,'#a3cef0')
     }
     else{
       const rows=['   ##  ','  #g#  ',' #bbb# ','#bbbb##','#yyyyy#',' #wygo#',' #ygg# ','  #g#  ','   #   '];
       const pal={'#':'#492234',b:'#bd6323',y:'#ffdb42',g:'#f69921',w:'#fffac2',o:'#b95b25'};
       rows.forEach((r,j)=>{for(let k=0;k<r.length;k++)if(pal[r[k]])box(x-11+3*k,v-15+3*j,3,3,pal[r[k]])})
     }
     if(i===topStep())text(a.wol?'천황봉':a.jiri?'천왕봉':a.halla?'백록담':a.seorak?'대청봉':'백운대',x,y-54,20)
   }
 }
 const x=feet(),y=yp(a.i);Kit.effects(a,x,y);
 if((a.juice>a.i||a.shelter>a.i)&&!fly)text((a.juice>a.i?'보호 ':'순풍 ')+((a.juice||a.shelter)-a.i),x,y+40,14);
 if(sprint()&&a.i>0&&!fly&&clock-a.land<1.15&&!a.levels[a.i].crack){
   box(x-28,y+10,56,7,ink);box(x-26,y+12,52*(1-(clock-a.land)/1.15),3,'#ffdd66')
 }
 if(grove()&&!fly){
   const u=clamp(x,-W/2+69,W/2-69);
   box(u-62,y+12,124,18,ink);box(u-56,y+17,112,8,'#537684');box(u-34,y+17,68,8,canPick()?'#fff880':'#ff9522');
   if(canPick())text('수확!',u,y+51,15,'#fff484');
   const z=u+56*ripe();
   box(z-8,y+13,16,16,ink);box(z-6,y+15,12,12,'#ffae23');box(z-4,y+16,5,4,cream);box(z,y+10,7,5,'#8ddd43')
 }
 if(fly){
   const k=fly.t;
   const [px,dy]=airPosition(k),py=y+dy;
   if(!save.liftLearned&&fly.lift&&!fly.glide&&!fly.returning){
     const hx=clamp(px,-W/2+86,W/2-86);
     box(hx-79,py-99,158,39,ink);
     text(touch()?Relay.say('한 번 더 탭!','Tap again!','再点一次！'):'한 번 더! 탭 / 스페이스',hx,py-76,13,'#ceffff',0);
     box(hx-75,py-69,150*(1-(fly.elapsed||0)/1.45),5,fly.elapsed>=.12&&fly.elapsed<=.48?'#ffda49':'#74f8e7')
   }
   if(fly.glide){
     for(let j=1;j<=6;j++){
       const [tx,ty]=airPosition(Math.max(fly.glide.start,k-j*.045));
       box(tx-9,y+ty-19+Math.sin(j*3)*28,14-j,3,'#fff2ad')
     }
     text('▼',fly.end,y-124,16,'#fff497')
   }
   if(fly.rope){
     c.beginPath();c.moveTo(px,py-28);c.lineTo(pos(a.i+1,clock),y-164);
     c.strokeStyle=ink;c.lineWidth=6;c.stroke();c.strokeStyle='#ffcc38';c.lineWidth=3;c.stroke()
   }
   if(!fly.rope&&!fly.returning)for(let j=1;j<7;j++){
     const q=Math.max(0,k-.05-j*.045),[tx,ty]=airPosition(q),d=9-j;
     box(tx-d/2,y+ty-28-d/2,d,d,(a.combo>=5?'#ffdc4a':a.combo>=2?'#a9ffd6':'#ffffff')+['b0','8c','68','4a','30','1c'][j-1])
   }
   const [wide,tall]=RangeFx.pose(k,true);
   c.save();c.translate(Math.round(px),Math.round(py));c.scale(wide,tall);
   squirrel(0,0,65,...airborne(fly,k,a.combo));c.restore();
 }else{
   if(a.levels[a.i+1]&&!Walk.strolling()&&(aim||!Hazard.blind()))face=(!aim||grip()?pos(a.i+1,clock):target())>x?1:-1;
   const elapsed=clock-a.land;
   const pose=stance(a,elapsed);Walk.marks(x,y);
   box(x-19,y-3,38,4,'#33203677');
   const [wide,tall]=RangeFx.pose(0,false);
   c.save();c.translate(Math.round(x),Math.round(y-2+RangeFx.dip()));c.scale(wide,tall);squirrel(0,0,65,pose,0,clamp(elapsed/.2,0,1));c.restore();
   if(pose==='walk'&&Math.floor(now*9)%2)box(x-face*19,y-6-(now*40)%7,4,4,'#f5e6c2a0');
   if(a.levels[a.i].crack&&!(a.juice>a.i||a.anchor>a.i)){
     const px=pos(a.i,clock),left=limit()-clock+a.land;
     box(px-32,y+16,64,9,ink);box(px-30,y+18,60*clamp(left/limit(),0,1),5,left<1?'#ff6845':'#ffd762');
     text(String(Math.ceil(left)),px,y+43,15)
   }
   if(grip()){
     const tx=clamp(a.levels[a.i+1].x,70-W/2,W/2-70),v=y-169;
     box(tx-6,v,12,47,ink);box(tx-3,v,6,47,'#ffce48');
     box(tx-68,v-10,136,21,ink);box(tx-64,v-6,128,13,'#bb4b40');
     const width=Math.min(62,Math.round(62*landingWidth(a.levels[a.i+1])/(a.levels[a.i+1].w*.98)));box(tx-width,v-6,2*width,13,'#5ac584');box(tx-10,v-6,20,13,'#ffdc4d');
     box(tx+tension()*62-3,v-12,6,25,'white');
   }else if(lift()){
     const tx=arrival();
     for(let j=0;j<10;j++){
       const u=(j+clock*3)%10/10;
       box(x+(tx-x)*u-3,y-120*u-195*u*(1-u)-7,5,5,'#9afaff')
     }
     text('▼',tx,y-122,16,'#85f9ff')
   }else if(aim||a.i===0){
     const end=aim?target():pos(1,clock),b=a.levels[a.i+1];
     const alternate=b.lookout?.x??b.fork;
     const side=alternate&&Math.abs(end-alternate)<Math.abs(end-arrival());
     const goal=side?alternate:arrival(),radius=side?(b.lookout?Lookouts.radius():a.power==='boots'?34:28):landingWidth(b);
     const distance=Math.abs(goal-end),tint=b.fork&&Math.abs(end-b.fork)<=28?'#ffbf43':isLight(a.i+1)&&Math.abs(end-lightX(a.i+1,clock+flightTime))<=12?'#97ff8e':distance<14?'#ffdd4d':distance<=radius?'#70ffbd':'#ff6758';
     if(aim&&!Hazard.blind()){
       box(goal-radius,y-6-120,radius*2,7,ink);
       box(goal-radius+2,y-5-120,radius*2-4,4,'#64e6ad');
       box(goal-14,y-126,28,6,'#ffd044');
       if(b.bridge){
         const u=goal+bell(b);
         box(u-14,y-127,28,7,'#fff196');
         if(Math.abs(u-end)<=14)text('풍경종 +400',clamp(u,-W/2+60,W/2-60),y-185,14,cream)
       }
       if(!side&&b.star)box(goal+b.star*(b.w/2-11)-9,y-127,18,7,'#ffad36');
       const friend=rescueAt(a.i+1);
       if(friend)box(goal+friend.offset-friend.radius,y-126,friend.radius*2,6,'#6dffb4')
     }
     const tone=Hazard.blind()?'#ffffff':Hazard.danger()?'#ff6758':tint;
     for(let k=.12;k<1;k+=.065)box(x+(end-x)*k-2,y-120*k-290*k*(1-k),5,5,tone);
     text('▼',end,y-126,19,tone);if(!aim)text('여기에 착지',end,y-177,16)
   }
 }
 if(mode==='play'&&H>700&&H<1100){
   const badges=[a.anchor>a.i?'고정 '+(a.anchor-a.i):'',a.magnet>a.i?'자석 '+(a.magnet-a.i):''].filter(Boolean);
   if(badges.length)text(badges.join(' · '),0,H-(Object.keys(a.gear||{}).length?144:104),14,cream)
 }
 if(mode==='play'&&drift()&&!grip()&&!lift()){
   const dir=Math.sign(drift()),speed=Math.abs(drift());
   for(let j=0;j<9;j++){
     const u=dir*((j*127+clock*(80+speed*4))%W-W/2);
     box(u,H*.33+(j*71)%(H*.45),8+speed*.55,2,'#defbff8c')
   }
   text((dir>0?'바람 ▶ ':'◀ 바람 ')+Math.round(speed),0,Math.max(H*.245,H*.2+46),16) // clear of the place-name band
 }
 const k=fly?.t||0;
 const [cx,cy]=fly?airPosition(k):[x,0];
 const perch=fly?null:pos(a.i,clock);
 if(fly)Lookouts.trail(k);
 if(fly?.move!=null)Moves.trail(cx,y+cy,k);
 Village.follow(a,cx,y+cy+Math.sin(k*Math.PI)*19,face,now,perch,a.levels[a.i].w);
 Legends.follow(a.legend,cx-face*54,y+cy-92,face,now);
 Hazard.tide(yp);RangeFx.world(base+a.cam*120);Tutorial.mark(yp);Relay.hud(a);RangeFx.overlay();
}
function render(){
 if(Traverse.active()){Traverse.render();return}
 if(mode==='lantern'||mode.startsWith('lt')){
   const k=Math.min(4,Math.floor((save.lantern?.summits||0)/3));
   if(k)[null,drawSeorak,drawHalla,drawJiri,drawWolchul][k](c,W,H,16,now);
   else scene(9);
   box(0,0,W,H,'#08193157');
   for(let n=0;n<24;n++){
     const x=(n*139)%W+13*Math.sin(n+now*.75),y=H-(n*91+now*(10+n%6))%H;
     box(x-5,y-2,11,16,ink);box(x-4,y,9,10,'#ff8051');box(x-3,y+2,7,6,'#ffec8c')
   }
   return
 }
 const inGame=['play','camp','path','power','rest','pause','spent','lost'].includes(mode);
 if(mode==='town')return;
 if(mode==='boss'){if(run.wol)drawWolchul(c,W,H,39,now);else if(run.jiri)drawJiri(c,W,H,48,now);else if(run.halla)drawHalla(c,W,H,45,now);else if(run.seorak)drawSeorak(c,W,H,42,now);else scene(36);return}
 if(mode==='ending'||mode==='epilogue'){Journal.ending();return}
 // The painted backdrops were made for the short climb; a long hike scrolls through them more slowly.
 const viewCam=inGame?Math.min(run.cam,Ridge.base(run))*(run.long?1-run.long/Ridge.base(run):1):0;
 if(run?.wol&&(inGame||mode==='photo'||mode==='win'))drawWolchul(c,W,H,inGame?viewCam:39,now);
 else if(run?.jiri&&(inGame||mode==='photo'||mode==='win'))drawJiri(c,W,H,inGame?viewCam:48,now);
 else if(run?.halla&&(inGame||mode==='photo'||mode==='win'))drawHalla(c,W,H,inGame?viewCam:45,now);
 else if(run?.seorak&&(inGame||mode==='photo'||mode==='win'))drawSeorak(c,W,H,inGame?viewCam:42,now);
 else scene(inGame?viewCam:mode==='photo'||mode==='win'?36:0);
 if(inGame||mode==='photo'||mode==='win')Weather.draw(c,W,H,run,now);
 const [jx,jy]=mode==='play'?RangeFx.shake():[0,0];
 if(mode==='win')RangeFx.sparks();
 c.save();c.translate(Math.floor(W/2)+Math.round(jx),Math.round(jy));
 if(inGame)play();else home(mode==='win'||mode==='photo');
 c.restore();if(!['play','home','photo'].includes(mode))box(0,0,W,H,'#09183373');
}
let last=0,lastPaint=-Infinity;
function frame(t){
 const dt=Math.min(.05,(t-last)/1000);last=t;now+=dt;
 if(Traverse.busy()&&!document.hidden)Traverse.tick(dt);
 if(mode==='camp'&&!document.hidden)Camp.draw(dt);
 Walk.show();Tutorial.tick();Hearts.tick(t);
 if(mode==='play'&&!document.hidden){update(dt);const tip=document.querySelector('#tip');if(tip&&toast<clock)tip.textContent=''}
 if(!['pause','confirm','rangePause'].includes(mode)&&!document.hidden&&!(mode==='town'&&ui.querySelector('dialog[open]')))music();
 // Keep jump physics at display cadence. Limit idle scenery to 24 fps.
 if(!document.hidden&&(Traverse.busy()||['play','camp','photo'].includes(mode)||t-lastPaint>=40)){
   render();lastPaint=t
 }
 requestAnimationFrame(frame)
}
screens('home');storageNotice();Intro.first();Metrics.log('app_open',{fresh:fresh(),wins:save.wins||0});if(!Intro.active())Legends.greet();requestAnimationFrame(frame)
if(recovered)setTimeout(()=>{recovered=false;storageNotice()},5000)
