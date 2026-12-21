'use strict';
const Expedition=(()=>{
 const t=(s)=>s.split('|')[({en:1,zh:2})[save.lang]||0];
 const title=()=>t('별빛 지도|Starlight Atlas|星光地图');
 const names=['성문의 봉인|Gate stones|城门封印','얼음 호수|Frozen lake|冰湖','용암 수로|Lava channels|熔岩水道','꽃의 미로|Blossom maze|花海迷宫','달의 거울|Moon mirrors|月镜'];
 const stories=['성문이 열리고 여우가 첫 별을 물고 왔어요.|Fox brings the first star through the open gate.|城门开了，狐狸叼回第一颗星。','호수 아래 잠든 박새의 별이 깨어나요.|A songbird’s star wakes beneath the ice.|冰下沉睡的山雀之星醒来了。','샘물이 노루의 별을 백록담으로 실어 왔어요.|The spring carries Deer’s star to the crater lake.|泉水把小鹿的星星带到了白鹿潭。','반달곰이 꽃가루 속에서 별을 찾았어요.|Bear finds a star hidden in pollen.|黑熊在花粉中找到了星星。','수리부엉이의 거울에 별이 떠올랐어요.|A star rises in Owl’s mirror.|猫头鹰的镜中升起了一颗星。'];
 const count=k=>Object.keys(save.atlasBest||{}).filter(id=>k==null||Math.floor(+id/20)===k).length;
 const link=()=>btn('✦ '+title()+'  '+count()+'/100','atlas');
 let k=-1,view='list',prize='';
 const open=n=>n===0||save.atlasBest?.[k*20+n-1]&& (n<5||Journal.wins()[k]>0);
 function draw(){
   const total=count(),exit=btn(t('산 선택|Trails|选择山峰'),'routes');
   if(view==='list'){
     ui.innerHTML=panel('✦ '+title(),total+'/100<progress value="'+total+'" max="100"></progress>'+t('산마다 다섯 길을 먼저 열고 완등하면 나머지 길에 도전할 수 있어요.|Try five trails on each mountain. Reach its summit to continue beyond five.|每座山先探索五条路，登顶后可继续挑战。'),
     ...names.map((s,j)=>btn(badges[j][0]+' · '+t(s)+'<small>'+('★'.repeat(Math.floor(count(j)/5))+'☆'.repeat(4-Math.floor(count(j)/5)))+'　'+count(j)+'/20</small>','atlasK'+j)),total===100?btn('★★★★★','atlasEnd',true):'',exit);return
   }
   const label=badges[k][0]+' · '+t(names[k]),back=btn(title(),'atlas');
   if(view==='levels'){
     ui.innerHTML=panel(label,Atlas.rules(k)[({en:1,zh:2})[save.lang]||0],
     '<div class="atlasLevels">'+Array.from({length:20},(_,i)=>{
       const id=k*20+i,best=save.atlasBest?.[id];
       return '<button data-id="atlasN'+i+'" '+(open(i)?'':'disabled')+' class="'+(best?'done':open(i)?'gold':'')+'">'+(i+1)+(best?'<small>✓ '+best+'</small>':'')+'</button>'
     }).join('')+'</div>',!Journal.wins()[k]?'<small>'+t('6번부터는 이 산 완등 필요|Summit required from trail 6|第6关起需先登顶')+'</small>':'',back);return
   }
   if(view==='end'){
     ui.innerHTML=panel('★★★★★',t('별을 잇는 산장|The lodge of five stars|五星山庄')+'<br><br>'+t('다섯 친구의 별이 산장 지붕에 내려앉았어요. 이젠 안개가 내려도 누구나 집으로 가는 길을 찾을 수 있어요.|Five stars settle on the roof. Even in the thickest fog, everyone can find the way home.|五颗星落在山庄屋顶。即使大雾弥漫，大家也能找到回家的路。'),back,btn(t('마을|Village|村庄'),'town'));return
   }
   const a=save.atlasRuns[k],b=a.b,n=b.n,id=k*20+n;
   if(b.done){
     ui.innerHTML=panel(label+' #'+(n+1),t('완료|Cleared|完成')+' · '+a.steps+' / '+t('최고|Best|最佳')+' '+save.atlasBest[id]+'<small>'+prize+'</small>'+(n===19?t(stories[k]):''),
     total===100?btn('★★★★★','atlasEnd',true):'',n<19&&open(n+1)?btn(t('다음 길|Next trail|下一关'),'atlasN'+(n+1),true):exit,btn(t('다시 도전|Replay|重玩'),'atlasRetry'),back);return
   }
   const rules=Atlas.rules(k)[({en:1,zh:2})[save.lang]||0];
   const cells=Atlas.tiles(b).map(({kind,text},i)=>{
     const pipes=k===2?[1,2,4,8].map(d=>b.c[i]&d?'<i class="pipe p'+d+'"></i>':'').join(''):text;
     return '<button class="'+kind+'" aria-label="'+(i+1)+' '+text+'" data-id="atlasT'+i+'" '+(kind==='wall'?'disabled':'')+'>'+pipes+'</button>'
   }).join('');
   ui.innerHTML='<section class="atlasBoard a'+k+'"><div class="atlasGrid" style="--s:'+b.size+'">'+cells+'</div><div class="atlasSide"><strong>'+label+'　'+(n+1)+'/20</strong><p>'+rules+'</p>'+row(btn('↶ '+a.steps,'atlasUndo'),btn(t('초기화|Reset|重置'),'atlasReset'),btn(t('목록|List|列表'),'atlasK'+k))+'</div></section>'
 }
 function act(id){
   if(id==='atlas'){view='list';k=-1;screens('atlas');return}
   if(mode!=='atlas')return;
   if(id==='atlasEnd'&&count()===100){view='end';draw();return}
   if(/^atlasK[0-4]$/.test(id)){k=+id.at(-1);view='levels';draw();return}
   if(k<0)return;
   const runs=save.atlasRuns??={},a=runs[k];
   if(id.startsWith('atlasN')||id==='atlasReset'||id==='atlasRetry'){
     const n=id.startsWith('atlasN')?Number(id.slice(6)):a.b.n;
     if(!Number.isInteger(n)||n<0||n>=20||!open(n))return;
     if(id==='atlasN'+n&&a&&!a.b.done&&a.b.n!==n){runs['hold'+k+'-'+a.b.n]=a}
     const slot='hold'+k+'-'+n;
     if(!a||a.b.n!==n||a.b.done||id==='atlasReset')runs[k]=runs[slot]||{b:Atlas.make(k,n),steps:0,history:[]};
     delete runs[slot];view='board';prize=''
   }else if(view==='board'&&!a.b.done){
     if(id==='atlasUndo'&&a.history.length){a.b=a.history.pop();a.steps--}
     else if(id.startsWith('atlasT')){
       const old=JSON.stringify(a.b);
       if(!Atlas.move(a.b,+id.slice(6)))return;
       a.history.push(JSON.parse(old));if(a.history.length>100)a.history.shift();a.steps++;
       if(a.b.done){
         const best=save.atlasBest??={},idx=k*20+a.b.n;
         if(!best[idx]){
           save.nuts+=5;prize=t('도토리|Acorns|橡果')+' +5';
           if((a.b.n+1)%5===0){const gems=save.rare??=[0,0,0,0,0];gems[k]=(gems[k]||0)+2;prize+=' · '+Explore.name(k)+' +2'}
         }
         best[idx]=Math.min(best[idx]||Infinity,a.steps);a.history=[];ping(88);ping(95,.35,.05,.15)
       }
     }
   }
   store();draw()
 }
 return {link,draw,act}
})();
