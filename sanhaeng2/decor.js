'use strict';
const Decor=(()=>{
 const names=['비우기','진달래 화분','반딧불 등','무지개 바람개비'],prices=[0,0,10,20];
 function paint(r,tile,t){
  for(let j=0;j<5;j++){
   const id=save.garden?.[j],x=142*j;
   if(!id)continue;
   for(let d of [-1,1]){
    const u=x+44*d,y=40;
    r(u-11,y,22,3,'#20334266');
    if(id===1){
     tile(u-7,y-10,14,11,'#c35436');tile(u-9,y-11,18,5,'#ee8e47');
     for(let i=-1;i<=1;i++){
      const a=u+i*6,b=y-24+Math.abs(i)*6;
      r(a,b,2,y-11-b,'#1b523c');tile(a-5,b-4,11,9,'#ef5384');r(a-3,b-5,7,10,'#ff8eb2');r(a-1,b-1,3,3,'#ffea71')
     }
    }else if(id===2){
     tile(u-2,y-37,5,38,'#9e5a38');r(u-16,y-43,33,32,'#fff39a44');
     tile(u-8,y-37,17,18,'#f38b33');r(u-5,y-34,11,12,'#fff394');tile(u-11,y-39,23,5,'#225275');tile(u-6,y-42,13,5,'#4298a2');
     for(let k=0;k<6;k++)r(u+14*Math.sin(t+k),y-25+11*Math.cos(t*2+k*5),2,2,'#fffbb1')
    }else{
     tile(u-2,y-31,5,32,'#d39c51');
     for(let j=0;j<4;j++)for(let i=1;i<14;i++){
       const z=j*Math.PI/2+t*1.7+i*.05;
       r(u+Math.cos(z)*i-3,y-31+Math.sin(z)*i-3,6,6,['#ff6576','#54e8dd','#ffce3a','#bea8fc'][j])
     }
     tile(u-3,y-34,7,7,'#fff6bb')
    }
   }
  }
 }
 function mount(root,cancel){
  function open(game){
   cancel();unlock();
   const dlg=document.createElement('dialog');
   dlg.className='recreation';
   dlg.innerHTML='<h2>'+(game?'박새의 노래':'마을 정원')+'</h2><section></section><p aria-live="polite"></p><button class="done">마을로</button>';
   root.appendChild(dlg);
   const section=dlg.querySelector('section'),note=dlg.querySelector('p');
   dlg.onclose=()=>dlg.remove();
   dlg.querySelector('.done').onclick=()=>dlg.close();
   dlg.showModal();
   const refresh=()=>root.querySelector('strong').textContent='솔바람 · '+save.nuts;
   if(!game){
    let spot=2;
    const build=()=>{
     const id=save.garden?.[spot]||0;
     section.innerHTML='<div>'+['산장','공방','동료','상점','산행'].map((a,i)=>'<button data-spot="'+i+'" class="'+(spot===i?'gold':'')+'">'+a+'</button>').join('')+'</div>';
     names.forEach((name,i)=>{
      const cost=save.decorOwned?.includes(i)?0:prices[i],b=document.createElement('button');
      b.dataset.decor=i;b.disabled=id===i||cost>save.nuts;
      b.textContent=name+(id===i?' · 사용 중':cost?' · 도토리 '+cost:' · 무료');
      b.onclick=()=>{
       if(cost>save.nuts||!b.isConnected)return;
       save.nuts-=cost;save.garden??={};save.garden[spot]=i;
       if(cost)(save.decorOwned??=[]).push(i);
       store();refresh();ping(84);build()
      };
      section.appendChild(b)
     });
     note.textContent='보유 도토리 '+save.nuts+'개 · 한 번 구입하면 모든 곳에 배치할 수 있어요.';
     section.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{spot=+b.dataset.spot;build()})
    };
    build();return
   }
   const notes=[72,76,79],sequence=[];
   let pos=0,live=false;
   const start=document.createElement('button');
   start.className='gold';start.textContent='시작하기';
   const keys=notes.map((n,i)=>{
    const b=document.createElement('button');b.dataset.tone=i;b.textContent=['도','미','솔'][i];b.disabled=true;
    b.onclick=()=>{
     if(!live)return;flash(i);
     if(sequence[pos++]!==i)return finish(false);
     note.textContent='따라 연주하기 '+pos+'/'+sequence.length;
     if(pos===sequence.length){live=false;if(sequence.length===5)return finish(true);round()}
    };
    return b
   });
   const pad=document.createElement('div');pad.append(...keys);section.append(pad,start);
   note.textContent='빛나는 순서대로 따라 눌러요.\n3단계 성공 시 도토리 5개!';
   function flash(i){
    ping(notes[i],.36);keys[i].classList.add('lit');
    setTimeout(()=>keys[i].classList.remove('lit'),320)
   }
   function round(){
    keys.forEach(b=>{b.disabled=true;b.classList.remove('lit')});sequence.push(Math.floor(Math.random()*3));pos=0;
    note.textContent=(sequence.length-2)+'/3 · 순서를 기억하세요';
    sequence.forEach((v,i)=>setTimeout(()=>{if(dlg.open)flash(v)},600+i*570));
    setTimeout(()=>{if(!dlg.open)return;live=true;keys.forEach(b=>b.disabled=false);note.textContent='이제 따라 눌러요! 0/'+sequence.length},600+sequence.length*570)
   }
   function finish(ok){
    live=false;keys.forEach(b=>b.disabled=true);
    if(ok){save.nuts+=5;save.songWins=(save.songWins||0)+1;store();refresh();ping(84,.35,.05,.25)}
    note.textContent=ok?'합주 성공! 도토리 +5 · 총 '+save.songWins+'회':'아쉬워요! 정답은 '+sequence.map(i=>keys[i].textContent).join(' ');
    start.hidden=false;start.textContent='다시 도전'
   }
   start.onclick=()=>{start.hidden=true;sequence.length=0;for(let i=0;i<2;i++)sequence.push(Math.floor(Math.random()*3));round()}
  }
  root.querySelector('#dress').onclick=()=>open(false);
  root.querySelector('#melody').onclick=()=>open(true)
 }
 return {mount,paint}
})();
