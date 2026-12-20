'use strict';
const Explore=(()=>{
 const t=s=>s.split('|')[({en:1,zh:2})[save.lang]||0];
 const gems=['호박석|Amber|琥珀','빙정|Ice crystal|冰晶','흑요석|Obsidian|黑曜石','꿀수정|Honey quartz|蜜晶','월장석|Moonstone|月光石'];
 const name=i=>t(gems[i]);
 const stories=[
 ['성벽의 편지|The lost letter|城墙上的信','여우가 성문 틈에서 찢긴 편지를 찾았어요.|Fox found a torn letter in the old gate.|狐狸在城门缝里发现了一封残信。','두 조각을 맞추니 봉화대 지도가 나왔어요.|The scraps form a map of the beacon tower.|拼好碎片，烽火台地图出现了。','봉화대에 마지막 편지를 전해요.|Carry the letter to the beacon tower.|把信送到烽火台。','“무사히 돌아왔단다.” 여우가 웃었어요.|“I made it home.” Fox smiles at the news.|“我平安回来了。”狐狸笑了。'],
 ['바람 둥지|Wind nest|风之巢','박새의 노래가 눈보라에 묻혔어요.|Snow drowned out the song of a little bird.|暴雪淹没了山雀的歌声。','얼음 아래 둥지의 흔적이 보여요.|A nest lies hidden beneath the ice.|冰下出现了鸟巢的痕迹。','새끼들을 따뜻한 바위로 옮겨요.|Guide the chicks to a warm stone.|带雏鸟去温暖的岩石。','능선마다 작은 노래가 번져요.|Tiny voices fill the ridge again.|山脊上再次响起歌声。'],
 ['샘의 약속|Spring keeper|守泉人','노루가 물이 마른 샘을 지키고 있어요.|Deer stands guard by a dry spring.|小鹿守在干涸的泉边。','검은 돌 밑에서 물소리가 들려요.|Water whispers under black stone.|黑石下传来水声。','숨은 물길을 호수까지 이어요.|Reconnect the stream to the lake.|让暗流再次流入湖泊。','호수에 노루의 얼굴이 비쳐요.|Deer sees her face in the lake again.|湖面再次映出了小鹿的脸。'],
 ['벌들의 귀향|Bees come home|蜜蜂归巢','곰의 꿀단지에 길 잃은 벌이 앉았어요.|A lost bee rests on Bear’s honey pot.|迷路的蜜蜂落在熊的蜜罐上。','꽃가루가 계곡으로 이어져요.|A pollen trail leads into the valley.|花粉一路洒向山谷。','향기로운 꽃길로 벌을 데려가요.|Follow the blossoms to the hive.|沿着花路送蜜蜂回家。','빈 벌집에 날갯소리가 가득해요.|The empty hive hums once more.|空蜂巢又热闹起来了。'],
 ['달의 종|Moon chimes|月之铃','부엉이가 잃어버린 두 음을 찾아요.|Owl is searching for two missing notes.|猫头鹰在寻找两个音符。','구름다리에서 낮은 종이 울려요.|A low bell rings on the cloud bridge.|云桥上传来低沉的铃声。','달빛 아래 마지막 화음을 맞춰요.|Finish the chord under moonlight.|在月光下奏出最后的和弦。','종소리에 마을 등불이 켜져요.|Lights glow in the village as the bells ring.|铃声响起，山村灯火通明。']
 ];
 const adjacent=i=>[i-5,i+5,i%5?i-1:-1,i%5<4?i+1:-1].filter(j=>j>=0&&j<25);
 function generate(){
   const floor=[0],stack=[0];
   const pick=a=>a[Math.floor(Math.random()*a.length)];
   while(stack.length){
     const i=stack.at(-1),next=adjacent(i).filter(j=>adjacent(j).includes(2*j-i)&&!floor.includes(2*j-i));
     if(!next.length){stack.pop();continue}
     const mid=pick(next),end=2*mid-i;
     floor.push(mid,end);stack.push(end)
   }
   if(floor.includes(19)&&floor.includes(23))return generate();
   const gaps=Array.from({length:25},(_,i)=>i).filter(i=>i!==19&&i!==23&&!floor.includes(i)&&adjacent(i).filter(j=>floor.includes(j)).length>=2);
   const pool=floor.filter(i=>i!==0&&i!==24);
   const take=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0];
   return {floor,secret:pick(gaps),stars:[take(),take()],pos:0,steps:0,found:false,done:false}
 }
 const state=()=>run.maps[run.i];
 function options(s){return adjacent(s.pos).filter(i=>s.floor.includes(i)||(!s.stars.length&&i===s.secret))}
 function hint(){
   const s=state(),paths=[[s.pos]],seen=new Set([s.pos]);
   for(const path of paths){
     const i=path.at(-1);
     if(s.stars.length?s.stars.includes(i):i===(s.found?24:s.secret))return path[1];
     for(const j of options({...s,pos:i}))if(!seen.has(j)){seen.add(j);paths.push([...path,j])}
   }
 }
 function show(){
   run.maps??={};const s=run.maps[run.i]??=generate(),k=course(run),story=stories[k],ch=run.i===12?1:2;
   checkpoint('explore');
   const buttons=Array.from({length:25},(_,i)=>{
     const open=i===s.secret&&!s.stars.length,walk=s.floor.includes(i)||open;
     const label=i===s.pos?'<canvas width="36" height="36"></canvas>':s.stars.includes(i)?'★':open?'◆':i===24?'⚑':walk?'·':'';
     return '<button data-id="trail-'+i+'" class="'+(open?'cave':walk?'road':'pine')+(s.walked?.includes(i)?' visited':'')+(s.tip===i?' gold':'')+'" '+(s.done||!options(s).includes(i)?'disabled':'')+'>'+label+'</button>'
   }).join('');
   const note=s.done?name(k)+' +'+(s.found?2:1)+' · '+s.steps+' '+t('걸음|steps|步'):s.stars.length?t('밝은 길을 눌러 ★ 두 개를 찾아요|Tap lit paths to collect both stars|沿亮格收集两颗星'):s.found?t('숨은 길 발견! ⚑로 이동|Secret found! Reach ⚑|发现密道！前往 ⚑'):t('◆ 숨은 길로 보상 2배 · ⚑ 출구|◆ Secret doubles loot · ⚑ Exit|◆ 密道奖励翻倍 · ⚑ 出口');
   ui.innerHTML='<div class="panel hikeMap terrain'+k+'"><section><h2>'+t(story[0])+' '+ch+'/2</h2><p>'+t(story[ch*2-1+Number(s.done)])+'</p><small>'+note+'</small></section><div class="maze">'+buttons+'</div><footer>'+(!s.done?btn(t('힌트|Hint|提示'),'trail-tip'):'')+btn(t('돌아가기|Back|返回'),'trail-back')+'</footer></div>';
   const board=ui.querySelector('.maze');
   let start;
   board.onpointerdown=e=>{start=[e.clientX,e.clientY]};
   board.onpointerup=e=>{
     if(!start)return;
     const x=e.clientX-start[0],y=e.clientY-start[1];start=null;
     if(Math.max(Math.abs(x),Math.abs(y))<24)return;
     board.onclick=ev=>ev.stopPropagation();
     act('trail-'+(s.pos+(Math.abs(x)>Math.abs(y)?Math.sign(x):5*Math.sign(y))));
     setTimeout(()=>board.onclick=null,350)
   };
   drawFriend(ui.querySelector('.maze canvas').getContext('2d'),['fox','tit','deer','bear','owl'][k],18,18,36);
 }
 function act(id){
   if(mode!=='explore'||!id.startsWith('trail-'))return false;
   if(id==='trail-back'){screens(run.i===12?'path':'power');return true}
   const s=state(),i=Number(id.slice(6));
   if(s.done)return true;
   if(id==='trail-tip'){s.tip=hint();show();return true}
   if(!options(s).includes(i))return true;
   (s.walked??=[]).push(s.pos);s.pos=i;s.steps++;s.tip=null;
   if(s.stars.includes(i)){s.stars=s.stars.filter(j=>i!==j);ping(91)}
   if(i===s.secret){s.found=true;ping(97)}
   if(i===24&&!s.stars.length){
     const k=course(run);s.done=true;save.rare??=[0,0,0,0,0];
     save.rare[k]=(save.rare[k]||0)+(s.found?2:1);
     run.score+=s.found?800:300;run.nuts+=Math.max(2,24-s.steps);ping(88)
   }
   show();return true
 }
 addEventListener('keydown',e=>{
   if(typeof mode==='undefined'||mode!=='explore')return;
   const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key];
   if(d){e.preventDefault();if(e.repeat)return;act('trail-'+(state().pos+d))}
 });
 function workshop(){
   ui.innerHTML=panel(t('보석 세공|Gem workshop|宝石工坊'),t('숨은 길에서 보석을 모아요. 해당 산 출발 시 단계마다 안전줄 +1|Find gems on hidden trails. Each level adds one line on that mountain.|在隐秘小径收集宝石。每级增加该山的一条安全绳。'),
    ...gemsList(),btn(t('공방|Workshop|工坊'),'shop'))
 }
 function gemsList(){
   return ['#ffc342','#83eaff','#ad89d6','#ff912e','#f3abfd'].map((color,k)=>{
     const n=save.rare?.[k]||0,lv=save.jewels?.[k]||0,cost=4+lv*4;
     return '<button data-id="gem-'+k+'" '+(lv>=2||n<cost?'disabled':'')+'><span class=gem style="--gem:'+color+'"></span>'+badges[k][0]+' · '+name(k)+' Lv.'+lv+'<small>'+n+(lv>=2?' · MAX':' / '+cost+' · '+t('세공|Craft|制作'))+'</small></button>'
   })
 }
 function craft(k){
   const lv=save.jewels?.[k]||0,cost=4+lv*4;
   if(lv>=2||!(save.rare?.[k]>=cost))return;
   save.rare[k]-=cost;(save.jewels??={})[k]=lv+1;store();ping(94);workshop()
 }
 return {name,show,act,hint,gems:workshop,craft}
})();
