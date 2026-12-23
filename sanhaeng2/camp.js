'use strict';
// Optional camps at the two trail junctions, resumable between every strike.
const Camp=(()=>{
 const place=()=>run.i===12?'path':'power';
 function invite(){
   if(!run.patrol)return '';
   const state=run.camps?.[run.i];
   if(state?.step===5)return '<small>채집 완료 · '+state.hits+'/5회 성공</small>';
   return btn((run.i===12?'쓰러진 나무 다듬기':'수정 광맥 캐기')+' · '+(state?'이어하기':'5번 도전'),'camp')
 }
 function show(){
   const wood=run.i===12;
   run.camps??={};
   const s=run.camps[run.i]??={step:0,hits:0,phase:0,targets:Array.from({length:5},()=>20+Math.floor(Math.random()*60))};
   checkpoint('camp');
   const end=s.step===5;
   ui.innerHTML=panel(wood?'숲길 제재소':'수정 동굴',(end?'채집 완료':(s.step+1)+' / 5　·　민트색 칸에 맞춰요')+'<small>'+(wood?'목재':'광석')+' +'+s.hits+'　·　'+(s.note||'세 번 성공하면 안전줄 +1')+'</small>',
    '<canvas id=work width=150 height=75></canvas>',end?'':btn(Settings.keys(wood?'톱질하기 · Space':'곡괭이 휘두르기 · Space'),'strike',true),btn(end?'산행 계속':'갈림길로 돌아가기','leave-camp'));
   draw(0)
 }
 function draw(dt){
   const el=ui.querySelector('#work');if(!el)return;
   const g=el.getContext('2d'),s=run.camps[run.i],wood=run.i===12;
   const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
   r(0,0,150,75,'#091e31');
   for(let i=0;i<19;i++){
     const h=9+(i*31)%24;
     r(i*8,42-h,8,h,wood?'#165047':'#263155');
     r(i*8+2,38-h,5,5,wood?'#236457':'#37436a')
   }
   r(0,42,150,8,wood?'#496847':'#4a435e');
   if(wood){
     r(37,21,76,24,'#582939');r(39,23,72,18,'#b36332');r(41,24,68,4,'#faac50');
     for(let j=0;j<5;j++)r(44+j*13,32+j%2*5,10,2,'#864326');
     for(let j=0;j<4;j++)r(35+j*3,21+j*3,24-6*j,24-6*j,j%2?'#ffdc79':'#b56335')
   }else for(let j=0;j<5;j++){
     const x=44+j*15,h=15+(j*13)%21;
     r(x,44-h,13,h,'#407ad1');r(x+2,41-h,8,h,'#52e5ed');r(x+5,38-h,4,h,'#d6ffff')
   }
   if(s.step===5)return;
   s.phase+=dt*(1.75+s.step*.22);
   const u=75+59*Math.sin(s.phase),v=15+1.2*s.targets[s.step];
   r(12,56,126,12,'#3d5364');r(v-14,56,28,12,'#37c9a5');r(v-4,56,8,12,'#aaffe0');
   r(u-2,52,5,20,'#ffdb4e');r(u-1,53,2,17,'#fffad1');
   if(wood){
     r(u-4,7,10,9,'#d98044');r(u-2,9,6,4,'#41263b');r(u-2,16,5,23,'#d8f4ff');
     for(let j=0;j<5;j++)r(u+3,17+4*j,2,2,'#87bcd5')
   }else{
     r(u,11,3,26,'#ecae6a');r(u-9,9,21,6,'#94b9d3');r(u-9,9,19,2,'#fffcef')
   }
   if(!wood)r(u-9,13,4,6,'#94b9d3')
 }
 function act(id){
   if(id==='leave-camp'){screens(place());return true}
   if(id!=='strike')return false;
   const s=run.camps[run.i];
   if(s.step>=5)return true;
   const distance=Math.abs(60+59*Math.sin(s.phase)-1.2*s.targets[s.step]);
   if(distance<=14){
     s.hits++;run[run.i===12?'wood':'ore']++;run.score+=distance<=4?250:100;
     if(s.hits===3)run.rope++;
     s.note=s.hits===3?'안전줄 +1':distance<=4?'정중앙 +250':'성공 +100';ping(86)
   }else{s.note='아쉬워요';ping(50)}
   s.step++;s.phase=0;show();return true
 }
 return {show,draw,act,invite}
})();
