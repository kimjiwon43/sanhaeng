'use strict';
const Quests=(()=>{
 const jobs=[
  ['hare','산토끼 구조대','wood',[
   ['길 잃은 친구를 찾아 줘!','동물 구조',2,(a)=>a.rescued?.length],
   ['산길에 꽃 표식을 남겨 줘.','꽃길 활공',4,a=>a.flowers],
   ['새 구조대를 이끌어 줘.','세 마리 구조 후 완등',1,(a,w)=>w&&a.rescued?.length===3]
  ]],
  ['bear','반달곰 목수','ore',[
   ['흔들리는 다리를 고쳐야 해.','목재 모으기',4,a=>a.wood],
   ['튼튼한 쇠못이 필요해.','광석 모으기',6,a=>a.ore],
   ['꿀로 방수 왁스를 만들자!','지리산 벌꿀 수집',8,a=>a.honey]
  ]],
  ['owl','부엉이 등대지기','nuts',[
   ['밤길을 밝힐 별을 모아 줘.','별 수집',2,a=>a.stars],
   ['안개에 가린 길을 확인해 줘.','정상 특별 미션 성공',8,a=>a.seals],
   ['달빛을 따라 종을 울려 줘.','월출산 풍경종',9,a=>a.wol&&a.feat]
  ]]
 ];
 function info(i){
   const [id,name,type,stages]=jobs[i];
   const q=save.requests?.[i]||{done:0,n:0},step=q.done%3,round=Math.floor(q.done/3);
   const [story,label,size,measure]=stages[step];
   const need=size+Math.ceil(size*.35*Math.min(round,4));
   const amount=(step+1)*(type==='nuts'?15:2);
   return {id,name,type,q,step,round,story,label,measure,need,amount,ready:q.n>=need,
    prize:({wood:'목재',ore:'광석',nuts:'도토리'})[type]+' +'+amount+(step===2?' · 도토리 +30':'')}
 }
 function finish(a,win){
   if(a.questCounted)return;
   a.questCounted=true;
   save.requests??={};
   for(let i=0;i<jobs.length;i++){
     const {q,measure,need}=info(i);
     save.requests[i]={done:q.done,n:Math.min(need,q.n+(Number(measure(a,win))||0))}
   }
 }
 const ready=()=>jobs.some((_,i)=>info(i).ready);
 function show(note='산행 종료 시 자동 집계 · 재료는 소모되지 않아요'){
   const old=ui.querySelector('.requests')?.scrollTop||0;
   ui.innerHTML='<div class="panel requests"><header><h2>주민 의뢰</h2>'+btn('마을로','town')+'</header><small role="status">'+note+'</small>'+
    jobs.map((_,i)=>{
      const {id,name,q,step,round,story,label,need,prize,ready}=info(i);
      return '<section><canvas data-resident="'+id+'" width="48" height="48"></canvas><b>'+name+'</b>　'+(round+1)+'장 '+(step+1)+'/3<small>'+story+'</small><div>'+label+'　'+q.n+'/'+need+'</div><progress max="'+need+'" value="'+q.n+'"></progress>'+
       (ready?btn('받기 · '+prize,'request'+i,true):'<small>보상 · '+prize+'</small>')+'</section>'
    }).join('')+btn('산행 선택','routes')+'</div>';
   ui.querySelectorAll('[data-resident]').forEach(el=>drawFriend(el.getContext('2d'),el.dataset.resident,24,24,48));
   ui.querySelector('.requests').scrollTop=old
 }
 function act(id){
   if(mode!=='quests'||!/^request[0-2]$/.test(id))return false;
   const i=Number(id.at(-1)),{type,q,step,amount,ready,prize}=info(i);
   if(ready){
     save[type]=(save[type]||0)+amount;
     if(step===2)save.nuts+=30;
     save.requests[i]={done:q.done+1,n:0};store();ping(89);show('의뢰 완료 · '+prize)
   }
   return true
 }
 return {show,finish,act,ready}
})();
