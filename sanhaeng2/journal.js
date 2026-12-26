'use strict';
const Journal=(()=>{
 const seasons=['봄','여름','가을','겨울'], skies=['맑음','비','안개','눈'];
 const names=['북한산','설악산','한라산','지리산','월출산'];
 const peaks=['백운대 836m','대청봉 1,708m','백록담 1,947m','천왕봉 1,915m','천황봉 809m'];
 const tips=['중앙에 빠르게 착지해 속공을 이어요.','상승기류의 금빛 순간에 두 번째 점프!','감귤을 따면 세 구간 동안 발판이 버텨요.','좁은 꿀길에서 두 번째 꿀을 얻으면 발판이 고정돼요.','움직이는 다리 끝의 풍경종을 노려요.'];
 const forecast=[[0,1,0],[0,1,2],[0,2,0],[0,2,3]];
 const wins=()=>{const other=[save.seorakWins||0,save.hallaWins||0,save.jiriWins||0,save.wolWins||0];return [save.wins-other.reduce((a,b)=>a+b,0),...other]};
 const count=()=>wins().filter(v=>v>0).length;
 function climate(a){
   a.season??=a.day?a.day%4:save.season??0;
   a.weather=forecast[a.season][a.i<12?0:a.i<24?1:a.long>54?1+(Math.floor((a.i-24)/18)+1)%2:a.long&&a.i>=42&&a.i<60?1:2]
 }
 const label=a=>seasons[a.season]+' · '+skies[a.weather];
 const picks=()=>'<div class="row seasons">'+seasons.map((v,i)=>btn(v,'season'+i,(save.season??0)===i)).join('')+'</div><small>'+forecast[save.season??0].map(i=>skies[i]).join(' → ')+' · '+['봄꽃 보너스','비 오는 길 로프 감속','안개 속 별 보너스','눈길 붕괴 지연'][save.season??0]+'</small>';
 const slots=()=>Object.keys(save.album||{}).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<20);
 function capture(a){
   climate(a);const i=course(a)*4+a.season;
   const last=mode;
   try{
     mode='photo';render();
     const pic=document.createElement('canvas'),s=Math.min(400/W,620/H);
     pic.width=W*s;pic.height=H*s;pic.getContext('2d').drawImage(canvas,0,0,pic.width,pic.height);
     let src=pic.toDataURL('image/webp',.8);
     if(src.length>120000)src=pic.toDataURL('image/jpeg',.65);
     localStorage.setItem(key+'.pic'+i,src);
     save.album??={};save.album[i]={score:a.score,weather:a.weather};
     if(save.season==null||save.season===a.season)save.season=(a.season+1)%4
   }catch{a.noPhoto=true}finally{mode=last}
 }
 const scouts=()=>Object.values(save.treks||{}).filter(Boolean).length;
 const seals=()=>Object.values(save.ridges||{}).reduce((a,b)=>a+b,0);
 const after=()=>scouts()===6&&seals()===30;
 function tasks(){
   const m=save.medals||[],xp=Object.values(save.bonds||{});
   return [['첫 합주',save.songWins||0,1],['마을 정원',Object.values(save.garden||{}).filter(Boolean).length,5],['다섯 봉우리',count(),5],['사계절 기록',new Set(slots().map(i=>i%4)).size,4],['솔바람 마을',save.hut+save.built,6],['동물 친구들',xp.filter(Boolean).length,6],['구조대장',(save.patrolFlags||0).toString(2).split('1').length-1,5],['단짝 친구',Math.max(0,...xp),12],['정상 수집가',slots().length,20],['산행의 달인',badges.filter((b,i)=>m[i]>=b[2]).length,5],['여섯 탐험대',scouts(),6],['능선의 불빛',seals(),30],['여덟 별 원정대',Object.values(save.sky||{}).filter(v=>v===8).length,5]]
 }
 const ready=()=>count()===5;
 function screen(m){
   if(m==='album'){
     ui.innerHTML=panel('정상 사진첩 · '+slots().length+'/20','산과 계절별로 최근 사진 한 장을 남겨요.',btn('산행 여권','book'),'<div class=prints>'+names.map((v,i)=>'<section><b>'+v+' · '+peaks[i]+'</b><small>'+tips[i]+'</small><div>'+seasons.map((n,j)=>btn(n,'pic'+(4*i+j))).join('')+'</div></section>').join('')+'</div>');
     for(const b of ui.querySelectorAll('[data-id^="pic"]')){
       const i=+b.dataset.id.slice(3);b.disabled=!save.album?.[i];
       if(!b.disabled){const img=new Image();img.src=localStorage.getItem(key+'.pic'+i);b.prepend(img)}
     }
   }else if(m==='goals'){
     ui.innerHTML=panel('산행 도전',ready()?'정상 깃발 30개와 여섯 동료 탐험을 마치면 뒷이야기가 열려요.':'다섯 산을 완등하면 엔딩이 열려요.',btn('산행 여권','book'),ready()?btn('별빛 귀환 · 엔딩','ending',true)+(after()?btn('여섯 갈래의 봄 · 후일담','epilogue'):''):'',...tasks().map(([name,v,max],i)=>'<div class=task>'+name+'　'+v+' / '+max+(save.claimed?.[i]?'　✓':v>=max?btn('도토리 30개 받기','claim'+i,true):'<progress max='+max+' value='+v+'></progress>')+'</div>'))
   }else if((m==='ending'||m==='epilogue'&&after())&&ready()){
     save.ended=true;store();[60,64,67,72,76,79].forEach((v,i)=>ping(v,.8,.04,i*.25));
     ui.innerHTML='<div id=foot>'+panel(m==='epilogue'?'여섯 갈래의 봄':'별빛 귀환',m==='epilogue'?'눈이 녹자 우체통에 지도가 여섯 장 왔어요.\n길은 달라도 끝에는 같은 별이 있었죠.\n\n“이제 우리가 너를 데리러 갈게.”<small>친구들과 함께한 두 번째 봄</small>':'별빛을 따라 마을로 돌아왔어요.\n산장 앞에 도토리가 쌓여 있었어요.\n그 위엔 친구들의 편지가 놓여 있었죠.\n\n“다음 봄에도 우리 같이 걷자.”<small>완등 '+save.wins+'회 · 사진 '+slots().length+'장 · 첫 여정 끝</small>',row(btn('사진첩','album'),btn('마을로','town',true)))+'</div>'
   }else return false;
   return true
 }
 function act(id){
   if(/^season[0-3]$/.test(id)){save.season=Number(id.at(-1));store();screens('routes');return true}
   if(/^claim(?:[0-9]|1[0-2])$/.test(id)){
     const i=+id.slice(5),[,n,max]=tasks()[i];save.claimed??={};
     if(n>=max&&!save.claimed[i]){save.claimed[i]=true;save.nuts+=30;store();ping(90)}
     screens('goals');return true
   }
   if(/^pic\d+$/.test(id)){
     const i=+id.slice(3),a=save.album?.[i];if(!a)return true;
     ui.innerHTML=panel(names[Math.floor(i/4)]+' · '+seasons[i%4],skies[a.weather]+' · '+a.score+'점','<img class=postcard>',row(btn('목록','album'),btn('사진 저장','exportpic',true)));
     ui.querySelector('img').src=localStorage.getItem(key+'.pic'+i);return true
   }
   if(id==='exportpic'){const a=document.createElement('a');a.href=ui.querySelector('img').src;a.download='산행-'+Date.now()+(a.href.startsWith('data:image/jpeg')?'.jpg':'.webp');a.click();return true}
   return false
 }
 function ending(){
   const y=H*.38;
   if(mode==='epilogue'){
     scene(4);
     box(0,0,W,H,'#ffb77920');
     for(let j=0;j<52;j++){
       const x=(j*113+now*24+Math.sin(now+j)*14)%W,v=(j*73+now*(18+j%7))%H;
       box(x,v,6,4,'#fe93ae');box(x+2,v-2,4,4,'#ffe1df')
     }
   }else drawWolchul(c,W,H,39,now);
   for(let i=0;i<5;i++){const x=W/2+(i-2)*65,v=y-86+Math.sin(now+i)*8; text('★',x,v,25,'#ffd960')}
   rock(W/2,y,386,0);squirrel(W/2,y,72,'cheer');
   ['owl','fox','tit','bear','hare','deer'].forEach((id,i)=>drawFriend(c,id,W/2+(i<3?i-3:i-2)*49,y-22,42,now,i<3?1:-1))
 }
 return {after,wins,climate,label,picks,capture,screen,act,ready,ending}
})();
