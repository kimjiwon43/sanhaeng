'use strict';
const Kit=(()=>{
 const names=['boots','rope','pouch'],titles=['돌진','고정','자석'];
 const goods={
   snack:['잣 주먹밥',24,'체력 +1'],cord:['예비 로프',18,'안전줄 +1'],
   tea:['도라지차',12,'붕괴 대기 +1초'],wax:['송진 왁스',20,'착지 폭 +4px'],
   map:['보물 지도',25,'별마다 도토리 +5'],spark:['산딸기즙',36,'장착 기술 각 +1회'],
   wood:['목재 묶음',30,'목재 +3'],ore:['광석 꾸러미',42,'광석 +3']
 };
 function icon(i){
   const rows=["...3333.../..344443../.34444443./.34434343./3444444443/3441111443/3441221443/3331111333", "..222222../.24333332./2322222232/232....232/232.22.232/2322222232/.23333332./..2222222./.......233", "..3..3..3./.3..3..3../.......... /4444444444/4333333334/1222222221/.12222221./..111111../...2222...", "..333333../.34444443./.33222223./.23444332./.23333332./.22222222./.23333332./..111111..", "333..333../3443324433/3443324433/3423322243/3442324433/3443224433/3333324433/...333..33", "...3333.../..222222../...4334.../..344443../.34222223./.34233223./.32222223./.32111123./..333333..", "...1222221/..13233321/.134322221/122212221./34433221../3443331.../122221....", "...3....../..343..3../.34432343./.34232343./.34223232./.33222221./..222211.."][i].split('/');
   const palette=["#203849 #9eb9cf #d7eaf1 #fffde4", "#653634 #ba5c24 #ffbb44 #fff087", "#5d3140 #da6442 #90ce68 #fbffe4", "#683435 #f79324 #ffce3f #fff59c", "#81443b #d35134 #e5ac57 #ffea9f", "#842443 #fa444c #ffab59 #fff8e0", "#613030 #a8552d #df8d42 #ffde90", "#403c77 #4e74cc #59d9ee #e1ffff"][i].split(' ');
   const paths=palette.map((_,k)=>rows.map((row,y)=>[...row].map((v,x)=>+v===k+1?'M'+x+' '+y+'h1v1h-1z':'').join('')).join(''));
   return '<svg aria-hidden="true" width="30" height="30" viewBox="0 0 10 10" shape-rendering="crispEdges">'+paths.map((path,k)=>'<path fill="'+palette[k]+'" d="'+path+'"/>').join('')+'</svg>'
 }
 const cargo=()=>[...new Set(save.supplies||[save.pack])].filter(k=>Object.hasOwn(goods,k)).slice(0,2);
 function shop(note=''){
   const ready=cargo();
   const buttons=Object.entries(goods).map(([k,[name,n,info]],i)=>{
     const held=ready.includes(k),locked=save.nuts<n||(i<6&&ready.length===2);
     return '<button data-id="'+(held?'refund-':'buy-')+k+'" '+(!held&&locked?'disabled':'')+' ><span>'+icon(i)+'</span>'+name+'<small>'+info+'</small><b>'+(held?'반품 +'+n:'도토리 '+n)+'</b></button>'
   });
   const old=ui.querySelector('.wares')?.parentElement?.scrollTop||0;
   ui.innerHTML=panel('솔방울 상점','도토리 '+save.nuts+' · 배낭 '+ready.length+'/2<small>'+(note||'다음 일반 산행에 사용 · 출발 전 반품 가능')+'</small>',
    btn(Relay.say('하트 채우기','Refill hearts','补充爱心')+' · '+Hearts.count(),'hearts'),'<div class=wares>'+buttons.slice(0,6).join('')+'</div><small>즉시 지급 · 목재 '+save.wood+' / 광석 '+save.ore+'</small><div class=wares>'+buttons.slice(6).join('')+'</div>',
    (save.shopLog?.length?'<small>최근 거래<br>'+save.shopLog.join('<br>')+'</small>':''),row(btn('공방','shop'),btn('마을로','town')));
   ui.querySelector('.panel').scrollTop=old
 }
 function trade(id){
   const [op,k]=id.split('-'),item=goods[k],list=cargo();
   if(!item||!['buy','refund'].includes(op))return false;
   const [label,cost]=item,refund=op==='refund',raw=k==='wood'||k==='ore';
   if(refund){
     if(!list.includes(k))return true;
     list.splice(list.indexOf(k),1)
   }else{
     if(save.nuts<cost||list.includes(k)||(!raw&&list.length>=2))return true;
     if(raw)save[k]+=3;else list.push(k)
   }
   save.supplies=list;save.pack=list[0];save.nuts+=refund?cost:-cost;
   const log=label+(refund?' 반품 +':' 구입 −')+cost;
   save.shopLog=[log,...(save.shopLog||[])].slice(0,5);
   store();ping(88);shop(log);return true
 }
 const has=k=>run.supplies?.includes(k)||run.pack===k;
 const rank=k=>run.gear?.[k]??(run.tool===k?run.rank:0);
 function prepare(){
   if(run.patrol){
     run.supplies=cargo();run.pack=run.supplies[0];save.supplies=[];delete save.pack;
     if(has('snack'))run.hp++;
     if(has('cord'))run.rope++
   }
   run.charges=names.map(k=>rank(k)?1+Number(rank(k)>=3)+Number(!!run.mods?.[k])+Number(!!has('spark')):0)
 }
 function bar(){
   if(!run.charges?.some((v,i)=>rank(names[i])))return '';
   return '<div id=skills>'+run.charges.map((v,i)=>rank(names[i])?'<button data-id="skill-'+i+'" '+(v?'':'disabled')+'><b>'+(i+1)+'</b> '+titles[i]+' ×'+v+'</button>':'').join('')+'</div>'
 }
 function use(i){
   if(mode!=='play'||!run.charges?.[i]||aim||queue||fly?.returning)return;
   if(i===0){
     if(fly&&(fly.t>=.75||fly.glide)){message('착지 후 다시 사용해요');return}
     if(!fly)launch();
     if(fly.lift)glide(fly.end);
     else if(fly.t>0)fly.glide={start:fly.t,old:fly.end,boost:0};
     fly.end=pos(run.i+1,fly.time);fly.dash=true;
   }else{
     const field=i===1?'anchor':'magnet';
     if(run[field]>run.i){message('이미 사용 중이에요');return}
     run[field]=run.i+(i===1?4:6)
   }
   run.charges[i]--;checkpoint('play');ping(84);ping(91,.22,.04,.08);
   ui.querySelector('#skills').outerHTML=bar();
   message(['돌진 · 중앙 착지','4칸 바람과 붕괴 차단','6칸 별과 동물 자동 수집'][i])
 }
 function effects(a,x,y){
   if(a.anchor>a.i||a.magnet>a.i){
     const color=a.anchor>a.i?'#6cffe6':'#ffdf55';
     for(let i=0;i<10;i++){
       const t=now*3+i*.628;
       box(x+38*Math.cos(t),y-21+20*Math.sin(t),4,4,a.magnet>a.i&&i%2?'#ffdf55':color)
     }
   }
   if(fly?.dash)for(let j=1;j<6;j++){
     const [u,v]=airPosition(Math.max(0,fly.t-j*.04));box(u-4,y+v-28,13-j,8-j,'#ffed89')
   }
 }
 return {icon,shop,trade,prepare,rank,has,bar,use,effects}
})();
