'use strict';
const Town=(()=>{
 const places=['hut','shop','pets','store','routes'],names=['산장','공방','동료','상점','산행'];
 const step=142,ink='#302239',gold='#ffd16a',oak='#af5930';
 let x=284,face=1;
 function enter(){
  ui.innerHTML='<div id="hamlet"><canvas></canvas>'+names.map((v,i)=>'<button class="door" data-walk="'+i+'">'+v+'</button>').join('')+'<header><strong>솔바람 · '+save.nuts+'</strong><button data-id="quests" class="'+(Quests.ready()?'gold':'')+'">의뢰</button><button id="dress">꾸미기</button><button id="melody">새소리</button><button data-id="home">홈</button></header><footer><div><output>길을 눌러 걷거나 목적지를 선택해요</output></div>'+names.map((v,i)=>'<button data-walk="'+i+'">'+v+'</button>').join('')+'</footer></div>';
  const root=ui.firstChild,cv=root.querySelector('canvas'),g=cv.getContext('2d'),doors=root.querySelectorAll('.door'),msg=root.querySelector('output');
  const ctl=new AbortController(),opts={signal:ctl.signal};
  let dest=x,stop=-1,key=0,cam=x,w,h,ground,last=performance.now(),t=0,arrival=0;
  let stride=0,petX=x-face*53,petFace=face;
  function cancelWalk(){
    stop=-1;arrival=key=0;dest=x;
    root.querySelectorAll('footer button').forEach(b=>b.classList.remove('gold'));
    msg.textContent='건물이나 동물을 누르면 만날 수 있어요'
  }
  Decor.mount(root,cancelWalk);
  const scouts=Object.values(save.treks||{}).filter(n=>n>0).length;
  const growth=Math.min(5,save.wins||0)+(save.hut||0)+(save.built||0)+scouts;
  const stage=[1,4,8,12].filter(v=>growth>=v).length;
  root.dataset.stage=stage;
  if(stage)msg.textContent=['','돌길 마을','등불 마을','바람개비 마을','별빛 축제 마을'][stage]+(stage===4?' · 탐험 동료 '+scouts+'명':' · 다음 성장 '+growth+'/'+[1,4,8,12][stage]);
  function size(){
    const s=Math.min(innerWidth/348,innerHeight/262,2.6);
    w=cv.width=Math.round(innerWidth/s);h=cv.height=Math.round(innerHeight/s);
    ground=Math.round(h*.66);g.imageSmoothingEnabled=false;
  }
  size();addEventListener('resize',size,opts);
  function walk(i){
    key=0;dest=i*step;stop=i;arrival=0;msg.textContent=names[i]+'에 가는 중';
    root.querySelectorAll('footer button').forEach((b,j)=>b.classList.toggle('gold',i===j));
  }
  root.querySelectorAll('[data-walk]').forEach(b=>b.onclick=e=>{e.stopPropagation();unlock();walk(+b.dataset.walk)});
  cv.onpointerdown=e=>{
    if(e.isPrimary===false||e.button>0)return;unlock();
    const u=e.clientX*w/innerWidth-w/2+cam,v=e.clientY*h/innerHeight-ground;
    if(save.bonds.owl&&Math.abs(u-284)<44&&v>=-168&&v<-78){walk(2);return}
    if(save.bonds.bear&&Math.abs(u-221)<25&&v>=-74&&v<=10){walk(2);return}
    if(save.bonds.deer&&Math.abs(u-359)<21&&v>=-76&&v<=8){walk(2);return}
    const i=Math.round(u/step);
    if(i>=0&&i<=4&&Math.abs(i*step-u)<56&&v>=-110&&v<=3)walk(i);
    else{cancelWalk();dest=clamp(u,-46,step*4+46)}
  };
  addEventListener('keydown',e=>{
    if(!root.isConnected||root.querySelector('dialog'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(!e.repeat)cancelWalk();key=e.key==='ArrowLeft'?-1:1;e.preventDefault()}
    if(e.key==='Enter'&&!e.target.closest('button'))walk(clamp(Math.round(x/step),0,4));
    if(e.key==='Escape')screens('home')
  },opts);
  addEventListener('keyup',e=>{if(key&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){dest=clamp(x+key*6,-46,step*4+46);key=0}},opts);
  addEventListener('blur',()=>{if(key)cancelWalk()},opts);
  const r=(u,v,b,d,col)=>{g.fillStyle=col;g.fillRect(Math.round(u),Math.round(v),b,d)};
  const tile=(u,v,b,d,col)=>{r(u,v,b,d,ink);r(u+1,v+1,b-2,d-2,col)};
  function tree(u,y,s){
    r(u-2,y-44*s,4,44*s,'#583f37');
    for(let j=0;j<4;j++){
      const top=y+(-56+j*10)*s;
      for(let k=0;k<9;k++){
        const a=Math.ceil((1+k*(.76+j*.21))*s),v=top+2*k*s;
        r(u-a,v,2*a,Math.ceil(3*s),'#103d44');
        r(u-a+1,v,a+Math.round(a*.44),Math.ceil(2*s),j<2?'#358947':'#206840');
        r(u-a+1,v,Math.ceil(a*.55),Math.ceil(s),j<2?'#96cc4a':'#65a741');
        if(k%3===2)r(u+1,v,a/2,2,'#34704a')
      }
    }
  }
  function building(i){
    if(i===0&&save.hut>=2||i===1&&save.built){
      for(const d of [-1,1]){
        tile(d*49-12,-38,24,38,oak);tile(d*49-14,-43,28,7,'#274f67');
        tile(d*49-8,-30,16,17,'#ffb443');r(d*49-1,-29,2,15,ink);r(d*49-7,-22,14,2,ink)
      }
    }
    if(i===0&&save.hut===3){
      tile(-13,-102,26,28,oak);tile(-18,-106,36,6,'#316384');tile(-8,-97,16,13,'#fff79f')
    }
    const color=['#316384','#7a4052','#339176','#a92b41','#265953'][i];
    if(i===4){
      for(let side of [-1,1]){tile(side*27-4,-70,8,70,oak);tile(side*27-6,-10,12,11,'#9393a0')}
      tile(-38,-65,76,14,oak);
      for(let j=-1;j<=1;j++){r(7-6*Math.abs(j),-42+j*5,9,6,gold)}
      tile(-15,-39,24,5,gold)
    }else{
      const d=i===2?68:86;
      tile(-d/2,-58,d,57,'#6a3430');
      for(let j=0;j<10;j++){r(2-d/2,-53+j*5,d-4,4,oak);r(2-d/2,-53+j*5,d-4,1,'#ef9851')}
      for(let a of [-1,1]){
        tile(a*(d/2-4)-3,-57,7,58,'#7d3830');
        tile(a*24-8,-40,16,19,'#fff58f');r(a*24-7,-32,14,10,'#ffb942');r(a*24,-40,2,19,oak);r(a*24-8,-32,16,2,oak)
      }
      tile(-11,-36,22,35,'#452435');tile(-8,-33,16,32,'#904134');r(4,-20,2,3,gold);
      tile(-15,-5,30,5,'#e4a253');tile(-18,-2,36,4,'#8b4934');
      if(i===1){tile(21,-91,14,33,'#786573');tile(19,-93,18,6,'#94848a');
        for(let j=0;j<5;j++){const q=(t*10+j*6)%30;r(25+Math.sin(q*.25)*4,-96-q,6+q/6,5,'#ffffff81')}}
      if(i===3){
        for(let j=0;j<10;j++){tile(-45+j*9,-53,10,17,j%2?gold:'#ff5353')}
        tile(-48,-16,39,16,oak);for(let j=0;j<6;j++)tile(-47+j*6,-20-j%2*2,7,7,j%2?'#f55636':gold)
      }
    }
    const span=i===2?32:i===4?27:42;
    for(let j=0;j<6;j++){
      const a=span+j*2;
      tile(-a,-79+j*4,a*2,8,color);
      for(let z=-a+2;z<a-2;z+=5)r(z,-78+j*4,3,2,i===0||i===4?'#66b6bc':i===2?'#98c769':'#f68255')
    }
    for(let a of [-1,1]){tile(a*(span-2)-3,-52,7,10,'#f96130');r(a*(span-2)-2,-50,5,5,gold)}
  }
  function festival(){
    if(!stage)return;
    for(let u=-76;u<639;u+=28){
      for(let j=0;j<2;j++){
        const x=u+14*j,y=2+j*12;
        r(x,y,26,10,'#cd8962');r(x+1,y,24,8,(u+j)%3?'#fcd48a':'#ffe3a5');
        r(x+3,y,18,1,'#fff2bc')
      }
    }
    if(stage<2)return;
    for(let i=0;i<4;i++){
      const u=i*step+71;
      tile(u-3,-120,6,116,oak);tile(u-6,-14,12,12,'#786476');
      tile(u-12,-115,24,5,oak);tile(u-3,-124,6,7,gold);
      for(let k=-1;k<=1;k++){
        const x=u+k*10,y=-109+Math.abs(k)*8;
        r(x,-110,1,12,ink);tile(x-4,y,9,14,k?'#ed5842':'#ffaf2d');
        r(x-2,y+3,4,7,'#fff394');r(x,y+14,1,4,gold)
      }
      if(i<3)for(let j=1;j<step;j++){
        const v=-119+13*Math.sin(Math.PI*j/step);
        r(u+j,v,1,2,ink);
        if(j%16===8)for(let k=0;k<6;k++)r(u+j-5+k,v+2+k*2,11-2*k,2,['#ff7373','#ffdf64','#7bf3cd'][(j>>4)%3])
      }
      if(stage>=3&&i%2===0){
        g.save();g.translate(u,-135);g.rotate(t*.9);
        for(let j=0;j<4;j++){
          tile(-3,-31,8,28,j%2?'#f57354':'#ffe994');r(-2,-28,2,22,'#fffecf');g.rotate(Math.PI/2)
        }
        g.restore();tile(u-4,-139,9,9,gold)
      }
    }
    if(stage===4)for(let i=0;i<3;i++){
      const age=(t*.43+i/3)%1;
      if(age>.73)continue;
      for(let k=0;k<20;k++){
        const a=k*Math.PI/10,d=(1-Math.exp(-age*4))*(k%2?38:53);
        r(cam+(i-1)*w*.31+Math.cos(a)*d,-ground*.71+Math.sin(a)*d+age*age*43,3,3,k%2?'#fffbc2':['#ff8cb3','#74fff3',gold][i])
      }
    }
  }
  function draw(){
    if(bg.naturalWidth){const bw=bg.naturalWidth/2-6,bh=bg.naturalHeight/2-6,s=Math.max(w/bw,h/bh);
      g.drawImage(bg,3,3,bw,bh,(w-bw*s)*(.25+.5*cam/(4*step)),0,bw*s,bh*s)
    }else r(0,0,w,h,'#7ccdea');
    g.save();g.translate(Math.round(w/2-cam),ground);
    g.save();g.globalAlpha=.64;
    for(let j=-2;j<w/29+2;j++){
      const u=j*29+cam-w/2-(cam*.48%29);
      tree(u,-8,1.65+.34*Math.cos((j+Math.floor(cam*.48/29))*13))
    }
    g.restore();
    const left=Math.floor((cam-w/2)/22)-2;
    for(let j=left;j<left+w/22+5;j++)tree(j*22,-7,1.2+.6*Math.sin(j*13));
    r(-w,-14,2*w+650,h,'#4d953f');r(-w,-9,2*w+650,11,'#bbce54');
    for(let j=left;j<left+w/22+5;j++){
      tile(j*22,-22,4,19,oak);r(j*22,-17,22,3,'#eca559');
      r(j*22,-4,22,32,'#bd723f');r(j*22,-1,22,25,'#f7c473');
      for(let k=0;k<8;k++)r(j*22+(k*7)%22,2+(k*17+j*j)%21,3,2,k%2?'#e19951':'#ffe39a')
    }
    festival();
    for(let i=0;i<5;i++){
      g.save();g.translate(i*step,-5);building(i);g.restore();
      const u=(i*step-cam+w/2)*innerWidth/w;
      doors[i].style.left=u+'px';doors[i].style.top=(ground-89)*innerHeight/h+'px';
      doors[i].hidden=u<30||u>innerWidth-30
    }
    for(let j=left;j<left+w/22+5;j++){
      const u=j*22;
      for(let q=0;q<9;q++){
        const v=31+Math.abs(j*47+q*37)%Math.max(1,Math.floor(h-ground-34)),o=u+q*13%22;
        r(o,v,7,2,'#398543');r(o+1,v-2,2,3,'#89bb3e');r(o+4,v-3,2,3,'#68ad41')
      }
      for(let k=0;k<3;k++){
        let v=29+(j*j*7+k*53)%Math.max(12,Math.floor(h-ground-30)),a=u+(k*17)%21;
        r(a-3,v,7,2,'#306c39');r(a,v-5,2,6,'#b6d544');r(a-2,v-7,6,4,['#ffc969','#fff0dc','#ffa2ae'][k%3]);r(a,v-8,2,6,'#fff1ba')
      }
    }
    // A spring below the village path reflects the changing sky.
    if(h-ground>120){
      const fy=Math.round((h-ground)*.51);
      for(let j=-22;j<=22;j++){
        const span=Math.round(Math.sqrt(1-j*j/500)*91)+Math.floor(Math.sin(j*.53)*4);
        r(269-span,fy+j,span*2,1,j<-19?'#235842':j>18?'#96c641':'#3f9e93');
        if(Math.abs(j)<18)r(274-span+5,fy+j,span*2-16,1,j<-9?'#22667a':j<5?'#2988aa':'#53c3ba')
      }
      for(let k=0;k<24;k++)r(202+(k*23)%120+Math.sin(k+t)*4,fy-11+k*13%25,5+k%7,1,'#bafaff96');
      for(let k=0;k<10;k++){
        const u=213+k*13,v=fy+16+Math.sin(k)*5;
        tile(u,v,10,4,'#92bc45');if(k%3===0){r(u+2,v-4,6,4,'#ff98b0');r(u+3,v-6,4,4,'#fffdd1')}
      }
    }
    for(let i=0;i<5;i++)if(save.patrolFlags&(1<<i)){
      const u=i===4?453:i===3?649:i===2?481:520+i*93;
      r(u,-75,3,73,ink);r(u,-76,3,4,gold);
      for(let k=0;k<23;k++){
        const y=-72+Math.sin(t*4-k*.27)*2;
        r(u+3+k,y,1,16,i===4?'#8cfaff':i===3?'#946bd3':i===2?'#f48e26':i?'#de4845':'#168198');
        if(k>=6&&k<17)r(u+3+k,y+(k>=10&&k<13?3:7),1,k>=10&&k<13?11:3,'#fff8cb')
      }
    }
    if(save.built>=3)for(let j=0;j<24;j++){const u=220+j*6;r(u,32+j%2*4,4,8,'#246435');r(u-1,28+j%2*4,7,6,j%2?'#ef92be':gold)}
    if(save.greet!==dayKey()){
      tile(309,-42,22,14,'#fff5c8');r(318,-39,3,5,oak);r(318,-33,3,2,oak)
    }
    Decor.paint(r,tile,t);
    if(save.bonds.owl){
      tile(254,-110,60,28,'#453962');tile(250,-88,68,6,'#b98954');
      for(let j=0;j<26;j++){
        const a=Math.round(Math.sqrt(676-j*j));
        r(284-a,-110-j,2*a,1,ink);r(286-a,-110-j,2*a-4,1,j>18?'#9291db':'#555ab4');
        r(284-a*.65,-110-j,3,1,'#99c8ed')
      }
      for(let j=0;j<3;j++)tile(258+j*19,-106,13,13,gold);
      g.save();g.translate(289,-124);g.rotate(-.58+.08*Math.sin(t));tile(0,-5,36,10,'#75badb');tile(30,-8,7,16,gold);g.restore();
      for(let i=0;i<7;i++){
        const a=238+i*15,b=-150-i*17%24;
        r(a-3,b,7,1,gold);r(a,b-3,1,7,'#ffffde');if(Math.sin(i+t*3)>0)r(a-1,b-1,3,3,'#fff')
      }
      if(save.pet!=='owl')drawFriend(g,'owl',245,-112+3*Math.sin(t*4),30,t,1)
    }
    if(save.bonds.bear){
      tile(202,-13,31,6,oak);
      for(let j=0;j<4;j++)tile(205,-21-7*j,25,8,j%2?'#ea893b':gold);
      tile(202,-46,31,6,'#287385');r(214,-20,8,4,ink);
      for(let j=0;j<3;j++){
        const u=216+14*Math.sin(t*2+j*3),v=-51-6*j+3*Math.cos(t*3+j);
        r(u,v-2,4,3,'#ffffda');r(u,v,6,3,ink);r(u+2,v,2,3,gold)
      }
      if(save.pet!=='bear')drawFriend(g,'bear',213,0,33,t,1);
    }
    if(save.bonds.deer){
      // Jeju basalt guardian with an orange tree beside the animal lodge.
      tile(348,-11,29,7,'#626278');tile(353,-37,19,28,'#65667b');
      tile(351,-54,23,24,'#818195');tile(348,-59,29,8,'#494d60');tile(352,-66,21,9,'#53586d');
      for(let j=0;j<20;j++)r(355+j*7%15,-49+j*13%36,2,2,'#474860');
      for(const u of [354,367]){tile(u,-47,5,5,'#d6cbad');r(u+2,-45,2,2,ink);tile(u,-27,5,9,'#96919b')}
      tile(360,-47,5,11,'#afacac');r(359,-34,7,2,ink);
      r(380,-35,4,28,oak);
      for(let j=0;j<12;j++){let u=371+j*9%17,v=-46+j*7%21;r(u,v,9,10,'#246338');r(u,v,8,4,'#6baf44');r(u+3,v+3,4,4,'#ff932f');r(u+3,v+3,2,1,gold)}
      if(save.pet!=='deer')drawFriend(g,'deer',353,-5,34,t,-1)
    }
    if(save.pet!=='hare')drawFriend(g,'hare',242,-15,29,t,1);
    if(save.pet!=='fox')drawFriend(g,'fox',322,-15,31,t,-1);
    if(save.pet!=='tit')drawFriend(g,'tit',269,-41+3*Math.sin(t*4),20,t,1);
    const moving=Math.abs(dest-x)>1;
    if(moving){
      r(dest-7,15,14,3,'#fffbb9');
      for(let j=0;j<4;j++){
        const age=(stride*.22+j*.25)%1;
        r(x-face*(7+age*24),13-age*age*7,3,2,'#fff3bdac')
      }
    }
    if(save.pet){
      const flying=save.pet==='tit'||save.pet==='owl',hop=Math.abs(Math.sin(t*13));
      if(!flying)r(petX-9,17,19,3,'#75322266');
      drawFriend(g,save.pet,Math.round(petX),flying?-50+Math.sin(t*5)*4:6-(Math.abs(petX-x+face*53)>3?hop*7:0),flying?22:25,t,petFace)
    }
    r(x-16,15,32,4,'#74382783');
    g.save();g.translate(Math.round(x),15);g.scale(face,1);
    if(moving){
      const swing=Math.sin(stride),bounce=Math.round(2*Math.abs(swing));
      for(const side of [-1,1]){
        const u=2+side*(4+6*swing),v=-3-Math.max(0,side*Math.cos(stride))*4;
        tile(u-3,v-3,8,6,'#b84317');r(u,v-2,3,1,'#f38b2f')
      }
      g.beginPath();g.rect(-40,-48,80,43-bounce);g.clip();
      TrailSquirrel.draw(g,0,-bounce,37,'idle',t*6,null,{rot:.055})
    }else TrailSquirrel.draw(g,0,0,37,arrival?'cheer':'idle',t,null);
    g.restore();
    for(let j=0;j<34;j++)r(((j*73+t*14)%w)+cam-w/2,(j*29+t*11)%h-ground,3,2,'#ffe7aece');
    g.restore()
  }
  function loop(ms){
    if(!root.isConnected||mode!=='town'){ctl.abort();return}
    const dt=clamp((ms-last)/1000,0,.055);last=ms;t+=dt;
    if(key)dest=clamp(x+key*35,-46,step*4+46);
    const d=dest-x;
    if(d)face=Math.sign(d);
    const advance=clamp(d,-dt*225,dt*225);
    stride+=Math.abs(advance)*.115;
    x+=advance;
    const delta=x-face*53-petX;
    if(Math.abs(delta)>2)petFace=Math.sign(delta);
    petX+=delta*(1-Math.exp(-dt*12));cam+=(x-cam)*(1-Math.exp(-dt*9));
    if(stop>=0&&Math.abs(dest-x)<1){
      if(!arrival){arrival=t;ping(81);msg.textContent=stop===2?'산토끼와 친구들이 반겨요!':names[stop]+' 도착'}
      if(t-arrival>.32){
        ctl.abort();
        if(stop===2&&save.greet!==dayKey()){
          save.greet=dayKey();save.nuts+=8;store();ping(93);
          screens('pets');ui.querySelector('[role=status]').textContent='오늘의 인사 선물 · 도토리 +8개'
        }else screens(places[stop]);
        return
      }
    }
    draw();requestAnimationFrame(loop)
  }
  loop(last)
 }
 return {enter}
})();
