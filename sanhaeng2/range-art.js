'use strict';
// Pixel landscapes for the five ranges. Each camp-to-camp zone has its own hour
// of the day and altitude. Layers are painted once, then scrolled with parallax.
const RangeArt=(()=>{
 // [top, middle, horizon] for dawn, day, sunset and night.
 const skies=[
  [['#3a66b0','#8fb4e6','#ffd9cf'],['#1f6fc4','#6cc0f4','#e4f7ff'],['#3c3f8e','#d9788f','#ffd08a'],['#0b1238','#25357c','#5f7fc0']],
  [['#2c7c86','#8fd0b4','#fff0b8'],['#1c86b4','#7fd6d6','#eefcd0'],['#7a4a6e','#f09a62','#ffe28a'],['#08222f','#17505c','#4f9a86']],
  [['#5a4a96','#e58f93','#ffe0a0'],['#2f76b8','#8cc8ea','#ffeccb'],['#6a2f70','#f0705a','#ffd66e'],['#171238','#48306e','#a86488']],
  [['#2f5f9e','#8cc0d8','#ffe3ae'],['#1a63b0','#64b9e6','#fff1cc'],['#6e2c5a','#f2743e','#ffd257'],['#120f34','#3c2a66','#b0586a']],
  [['#5560a8','#b0a2dc','#ffdce0'],['#3a62bc','#92b4f0','#f0ecff'],['#54378c','#e07cae','#ffd0a0'],['#0d1038','#33358a','#8a78c8']]
 ];
 // Four tones, light to dark.
 const stones=[
  ['#b7c6de','#7f93b8','#54678f','#35456c'],['#b4d873','#5fa85a','#2f7a55','#1b4c48'],
  ['#ffe0b4','#cf9f8c','#8d667c','#523f62'],['#ffb347','#e0602d','#a83232','#5c2038'],
  ['#e4e2fb','#a6a6d6','#6b6eac','#41447c']
 ];
 const near=[
  ['#e9f7ff','#5f86ad','#2b4a70','#14233f'],['#9bd05c','#3a8a4e','#1d5a48','#0d2c33'],
  ['#c9b45c','#5f7a4c','#3a4a4c','#1f2238'],['#ffc244','#f0702a','#b5302c','#4c1a30'],
  ['#a9d6b4','#4f8a86','#34557c','#1c2347']
 ];
 const hours=[['#ffb08a',.13],['#ffffff',0],['#ff6a3c',.24],['#101a52',.6]];
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const pack=a=>(255<<24|a[2]<<16|a[1]<<8|a[0])>>>0;
 const css=a=>'rgb('+a.map(Math.round).join()+')';
 const sheet=(w,h)=>{const s=document.createElement('canvas');s.width=w;s.height=h;return s};
 const painter=canvas=>{const g=canvas.getContext('2d');return (x,y,u,v,color)=>{g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(u),Math.ceil(v))}};
 const hour=(zone,route)=>route===8?3:zone;
 const bank=new Map();
 function make(k,w,h,zone,route){
   const id=[k,w,h,zone,route].join('/');
   if(bank.has(id))return bank.get(id);
   if(bank.size>5)bank.delete(bank.keys().next().value);
   let seed=4821+k*67+route*109+zone*31;
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const salt=seed|0;
   const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+salt|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
   function noise(x,y){
     const u=Math.floor(x),v=Math.floor(y),f=x-u,g=y-v,s=f*f*(3-2*f),t=g*g*(3-2*g);
     const a=hash(u,v),b=hash(u+1,v),d=hash(u,v+1),e=hash(u+1,v+1);
     return a+(b-a)*s+(d-a)*t+(a-b-d+e)*s*t
   }
   const time=hour(zone,route),night=time===3,sky=skies[k][time].map(rgb),tint=rgb(hours[time][0]),dose=hours[time][1];
   const lit=(s,far=0)=>mix(mix(rgb(s),tint,dose),sky[2],far);
   const sunSide=route%2?1:-1,sx=Math.round(w*(route%2?.77:.23)),sy=Math.round(h*[.33,.2,.4,.22][time]);

   // Sky: banded gradient, sun or moon, stars and cumulus.
   const back=sheet(w,h),bg=back.getContext('2d'),dot=painter(back);
   const image=bg.createImageData(w,h),px=new Uint32Array(image.data.buffer);
   // Every sky color, by gradient band and halo step.
   const bands=Array.from({length:23},(_,i)=>{
     const u=i/22,base=u<.5?mix(sky[0],sky[1],u*2):mix(sky[1],sky[2],u*2-1);
     return Array.from({length:10},(_,j)=>pack(mix(base,night?[190,214,255]:[255,246,196],j/9*(night?.45:.62))))
   }),halo=h*(night?.17:.3);
   for(let y=0;y<h;y++){
     const u=Math.min(1,y/(h*.72))*22,dy=(y-sy)*1.15;
     for(let x=0;x<w;x++){
       const dx=x-sx,q=dx*dx+dy*dy,glow=q<halo*halo?1-Math.sqrt(q)/halo:0;
       px[y*w+x]=bands[Math.floor(u+((x+y)&1?.49:0))][Math.floor(glow*glow*9)]
     }
   }
   bg.putImageData(image,0,0);
   if(night)for(let i=0;i<w*.8;i++){
     const x=rand()*w,y=rand()*h*.5,big=rand()>.93;
     dot(x,y,1,1,big?'#ffffff':'#dfeaffa8');
     if(big){dot(x-1,y,3,1,'#dfeaff88');dot(x,y-1,1,3,'#dfeaff88')}
   }
   const disc=(paint,x,y,r,color)=>{for(let j=-r;j<=r;j++){const d=Math.floor(Math.sqrt(r*r+r*.6-j*j));paint(x-d,y+j,2*d+1,1,color)}};
   const orb=night?14:19;
   disc(dot,sx,sy,orb,night?'#f3f0d2':'#fff3b8');disc(dot,sx-2,sy-2,orb-4,night?'#fffdea':'#fffbe0');
   if(night)for(const [x,y,r] of [[5,-4,3],[-4,5,2],[3,6,2]])disc(dot,sx+x,sy+y,r,'#d9d6bd');
   const cloudTone=[mix(sky[2],[255,255,255],night?.12:.72),mix(sky[2],[255,255,255],night?.02:.3),mix(sky[1],sky[2],night?.35:.5)].map(css);
   function cloud(x,y,n,paint=dot){
     const parts=Array.from({length:Math.ceil(n/5)},(_,i)=>[x-n+i*10+rand()*5,Math.round(3+rand()*n*.2+Math.max(0,1-Math.abs(i*10-n)/n)*n*.26)]);
     for(const [tone,dy,dr] of [[2,2,0],[1,0,-1],[0,-2,-3]])for(const [u,r] of parts)if(r+dr>0)disc(paint,Math.round(u),y+dy-(r>>1),r+dr,cloudTone[tone])
   }
   for(let i=0;i<w/85+1;i++){
     const n=12+rand()*17,y=Math.round(h*(.12+rand()*.24));let x=Math.round(rand()*w);
     if(Math.abs(x-sx)<orb+n+14&&Math.abs(y-sy)<orb+15)x=Math.round(sx+(sx<w/2?1:-1)*(orb+n+16));
     cloud(x,y,n)
   }

   // Three ranges with lit and shaded faces.
   const middle=sheet(w,h),mg=middle.getContext('2d'),field=mg.createImageData(w,h),buffer=new Uint32Array(field.data.buffer);
   const spire=k===2||k===4;
   for(let layer=0;layer<3;layer++){
     const far=[.6,.33,.06][layer]*(night?.62:1),relief=[.62,.82,1][layer],space=[62,54,48][layer]*(spire?.52:1);
     const tones=stones[k].map(s=>lit(s,far)),snow=['#ffffff','#d6eafb','#9dbfe8','#6f93c6'].map(s=>lit(s,far)),haze=mix(sky[2],sky[1],.35);
     const wood=near[k].map(s=>lit(s,far+.08));
     const misty=[.86,.74,.4][layer],table=set=>set.map(s=>Array.from({length:8},(_,i)=>pack(mix(s,haze,i/7*misty))));
     const rock4=table(tones),snow4=table(snow),wood4=table(wood),fog=Array.from({length:h},(_,y)=>Math.floor(clamp((y-h*(.44+layer*.14))/(h*.2),0,1)*7));
     const peaks=Array.from({length:Math.ceil(w/space)+3},(_,i)=>{
       const x=(i-1+rand()*.75)*space,edge=Math.abs(x/w-.5)*2;
       return {x,y:h*(.33+layer*.125+zone*.022-Math.min(1,edge)*.1-rand()*.13+(spire?-.02:.03)),n:.75+rand()*.5}
     });
     for(const p of peaks)p.wave=Float32Array.from({length:h},(_,y)=>noise(y*.085,p.x|0));
     // Resolve every column first; slanted lookups below keep valleys from
     // showing as vertical seams.
     const tops=[],owners=[],pad=40;
     for(let x=-pad;x<w+pad;x++){
       let top=h,p=peaks[0];
       for(const q of peaks){
         const d=Math.abs(x-q.x)*q.n;
         const y=q.y+(k===2?Math.pow(d/12,3)*13:k===4?Math.pow(d/9,1.7)*13:d*(k===0?1.05:.72)+Math.sin(d*.21)*3);
         if(y<top){top=y;p=q}
       }
       top=Math.min(top,h*(.56+layer*.1)+noise(x*.07,layer)*h*.06);
       top=Math.floor(top+noise(x*.33,layer*9)*(k===1||k===3?5:3));
       tops.push(top);owners.push(p)
     }
     const bend=Array.from({length:h},(_,y)=>Math.round((noise(y*.05,layer+60)-.5)*44+(noise(y*.24,layer+70)-.5)*12));
     for(let x=0;x<w;x++){
       const top=tops[x+pad];
       for(let y=Math.max(0,top);y<h;y++){
         const d=y-top,p=owners[clamp(x+pad+Math.round(bend[y]*Math.min(1,d/34)),0,owners.length-1)],spine=p.x+(p.wave[y]-.5)*Math.min(26,6+d*.5);
         const bright=(x-spine)*sunSide>0;
         const rib=spire?noise(x*.42,y*.045+layer*7):noise(x*.13+(bright?-1:1)*y*.09,y*.055);
         let v=.5+((bright?.2:-.18)+(rib-.5)*.75)*relief-Math.min(.22,d/h*.5)+((x+y)&1?.035:-.035);
         let set=rock4;
         if(k===0&&rib+noise(x*.3,y*.21)*.4>.36+d*.0042+layer*.03){set=snow4;v+=.16}
         if(k===1||k===3){const leaf=noise(x*.3,y*.42);v+=(leaf-.5)*.62*relief}
         if(spire&&d>5&&noise(x*.21,y*.3)>(.86-Math.min(.42,d/h*1.25))){set=wood4;v+=.05+(noise(x*.5,y*.6)-.5)*.6}
         if(d<2)v+=.25;
         buffer[y*w+x]=set[v>.74?0:v>.47?1:v>.22?2:3][fog[y]]
       }
     }
   }
   mg.putImageData(field,0,0);
   const mid=painter(middle),tone=s=>css(lit(s,.1)),glow=night||time===2?'#ffe28a':tone('#ffe9b0');
   if(k===2&&(zone===1||zone===2)){
     const y=h*.47;
     for(let i=0;i<w;i++){
       const v=y+Math.sin(Math.PI*i/w)*20;
       mid(i,v,1,3,tone('#4a2f45'));mid(i,v,1,1,tone('#e09a62'));mid(i,v-9,1,1,tone('#ffcf8c'));if(i%9===0)mid(i,v-9,1,9,tone('#6a4458'))
     }
   }
   function hall(x,y,s){
     const wide=Math.round(27*s);
     mid(x-wide-3,y,wide*2+6,5,tone('#98a2a0'));mid(x-wide-3,y,wide*2+6,1,tone('#d8ddcf'));
     mid(x-wide+4,y-15,wide*2-8,15,tone('#7c2f2c'));
     for(let i=-wide+7;i<wide-8;i+=9){mid(x+i,y-12,6,11,glow);mid(x+i+3,y-12,1,11,tone('#8a4530'));mid(x+i,y-7,6,1,tone('#8a4530'))}
     mid(x-wide+1,y-18,wide*2-2,3,tone('#3f8f78'));mid(x-wide+1,y-18,wide*2-2,1,tone('#ffb45a'));
     for(let j=0;j<13;j++){
       const a=wide+8-Math.round(j*1.5)+(j<3?2-j:0);
       mid(x-a,y-19-j,a*2,1,tone(j%3?'#2f4358':'#4d6880'))
     }
     mid(x-wide+10,y-33,wide*2-20,2,tone('#7fa0ac'));mid(x-wide-11,y-22,4,2,tone('#7fa0ac'));mid(x+wide+7,y-22,4,2,tone('#7fa0ac'))
   }
   if(k===1&&zone<3)hall(Math.round(w*(zone%2?.24:.76)),Math.round(h*.6),1-zone*.17);
   const falls=[];
   if(k===4||k===1&&zone<2)for(const side of k===4?[-1,1]:[1]){
     const x=Math.round(w*(side<0?.1:k===4?.88:zone?.8:.2)),y=Math.round(h*(k===4?.36:.52)),u=k===4?16:9;
     for(let i=0;i<u;i++){
       const v=y+Math.floor(rand()*5);
       mid(x+i,v,1,h*.86-v,i%4===1?'#ffffff':tone(i%3?'#a9e4f4':'#6fb8dc'))
     }
     mid(x-1,y,1,h*.5,tone('#33406c'));mid(x+u,y,1,h*.5,tone('#33406c'));
     for(let i=0;i<22;i++)disc(mid,Math.round(x+u/2+(rand()-.5)*u*2.6),Math.round(h*.84+rand()*9),3+Math.floor(rand()*4),'#eefcff3a');
     falls.push({x,y,w:u,h:h*.86-y})
   }
   if(k===3&&zone<2){
     const u=Math.round(w*(zone?.24:.73)),v=Math.round(h*.7);
     hall(u,v-2,.62);
     for(let y=v+3;y<h;y++){
       const d=y-v;
       mg.drawImage(middle,0,Math.max(0,Math.round(v-d*.8)),w,1,Math.round(Math.sin(d*1.7)*(1+d*.03)),y,w,1);
       mid(0,y,w,1,css(mix(rgb('#1f4c78'),tint,dose))+'');
       mg.globalAlpha=.42;mg.drawImage(middle,0,Math.max(0,Math.round(v-d*.8)),w,1,Math.round(Math.sin(d*1.7)*(1+d*.03)),y,w,1);mg.globalAlpha=1;
       if(rand()<.55)mid(rand()*w,y,3+rand()*15,1,'#ffe0a066')
     }
   }

   // Foreground valley, thinning out with altitude and ending above the clouds.
   const front=sheet(w,h),paint=painter(front),leaf=near[k].map(s=>css(lit(s))),bark=css(lit('#5a3540'));
   function pine(x,y,n,shade){
     paint(x-1,y-n*.2,3,n*.2+4,bark);
     const tier=Math.max(5,Math.round(n/7));
     for(let j=0;j<n*.94;j++){
       const u=j%tier/tier,r=Math.round((j/n)*n*.27*(.62+.5*u)+1);
       const row=y-n+j;
       paint(x-r,row,r*2+1,1,leaf[3]);
       if(r<2)continue;
       paint(x-r+1,row,r*2-1,1,leaf[shade?3:2]);
       const a=sunSide<0?x-r+1:x+1;
       paint(a,row,Math.max(1,r-1),1,leaf[shade?2:1]);
       if(k===0?u<.48:u<.2&&!shade){const s=Math.max(1,Math.round(r*(1-u)*(k===0?1.5:.9)));paint(sunSide<0?x-r+1:x+r-s,row,s,1,leaf[shade&&k?1:0])}
     }
   }
   function maple(x,y,n,shade){
     for(let j=0;j<n*.6;j++)paint(x-1+Math.sin(j*.2)*1.5,y-j,3,1,bark);
     const puffs=Array.from({length:18},()=>{const a=rand()*6.3,r=Math.sqrt(rand());return [x+Math.cos(a)*r*n*.36,y-n*.66+Math.sin(a)*r*n*.27,3+Math.floor(rand()*n*.09)]}).sort((a,b)=>b[1]-a[1]);
     for(const [u,v,r] of puffs)disc(paint,Math.round(u),Math.round(v)+2,r+1,leaf[3]);
     for(const [u,v,r] of puffs){
       disc(paint,Math.round(u),Math.round(v),r,leaf[shade?3:2]);disc(paint,Math.round(u)+sunSide,Math.round(v)-1,Math.max(1,r-2),leaf[shade?2:1]);
       if(!shade)for(let i=0;i<r;i++)paint(u+(rand()-.5)*r*1.5+sunSide,v-rand()*r,2,1,leaf[0])
     }
   }
   const slope=x=>h*(1.04-[.31,.25,.17,.12][zone]*Math.pow(Math.min(1,Math.abs(x/w-.5)*2),1.7));
   for(const depth of [1,0]){
     for(let x=0;x<w;x++){
       const y=slope(x)+(depth?-7:7)+noise(x*.12,depth+40)*7;
       paint(x,y,1,h-y,leaf[3]);paint(x,y,1,2+noise(x*.4,5)*4,leaf[depth?3:2]);if(!depth)paint(x,y,1,1,leaf[1])
     }
     const count=Math.round(w/[9,12,19,30][zone]);
     for(let i=0;i<count;i++){
       const x=Math.round(rand()*w),edge=Math.abs(x/w-.5)*2,n=(15+rand()*18+edge*edge*(30+rand()*34))*[1,.92,.76,.62][zone]*(depth?.8:1);
       const y=Math.round(slope(x)+(depth?-3:12));
       (k===3||k===1&&rand()<.24?maple:pine)(x,y,Math.round(n),!!depth)
     }
   }
   if(zone>1)for(let i=0;i<w/13;i++)cloud(Math.round(rand()*w),Math.round(h*(zone===3?.9:.96)+rand()*h*.09),14+rand()*12,paint);
   let cave=null;
   if(k===4&&zone===1){
     cave=sheet(w,h);const wall=painter(cave);
     for(let x=0;x<w;x++){
       const edge=Math.abs(x/w-.5)*2,y=h*(.05+.1*edge)+noise(x*.16,2)*h*.09+(noise(x*.55,9)>.72?noise(x*.5,3)*h*.07:0);
       wall(x,0,1,y,'#171a3a');wall(x,0,1,y-3-noise(x*.3,1)*5,'#2a2d5c');if(noise(x*.2,7)>.5)wall(x,0,1,y*.55,'#3b3f78')
     }
     for(const side of [-1,1])for(let y=0;y<h;y++){
       const d=5+noise(y*.06,side+30)*13+noise(y*.3,side+3)*3;
       wall(side<0?0:w-d,y,d,1,'#171a3a');wall(side<0?0:w-d+4,y,Math.max(0,d-4),1,'#2a2d5c')
     }
     for(let i=0;i<15;i++){
       const side=i%2?1:-1,x=side<0?6+rand()*7:w-7-rand()*7,y=h*(.16+rand()*.8),n=6+rand()*10,c1=['#9ff4ff','#d9b8ff','#ffc6ec'][i%3];
       disc(wall,Math.round(x),Math.round(y),12,c1+'18');
       for(let j=0;j<n;j++){const r=Math.min(3,Math.floor(Math.min(j,n-j)/2)+1);wall(x-r-side*j*.5,y-j,r*2,1,c1);wall(x-side*j*.5,y-j,r,1,'#5b6bc4')}
     }
   }
   const art={back,middle,front,falls,cave,night,time,sunSide};bank.set(id,art);return art
 }
 const plate=document.createElement('canvas');let plateArt=null,plateKey='';
 // Camera position eases between ledges so the parallax never jumps on landing.
 function scene(k,r,at,t,storm=false){
   const zone=Math.min(3,Math.floor(at/24)),p=at-zone*24,w=Math.ceil(W/2)+16,h=Math.ceil(H/2)+2;
   const art=make(k,w,h,zone,r),sway=Math.sin(t*.09);
   // Offsets move in whole art pixels, so a standing player costs one opaque copy.
   const snap=v=>Math.round(v/2)*2,mx=-16+snap(sway*7),my=snap(p*1.15),fx=-16+snap(sway*14),fy=snap(p*2.7),key=[mx,my,fx,fy,W,H].join();
   if(plateArt!==art||plateKey!==key){
     plateArt=art;plateKey=key;
     if(plate.width!==W||plate.height!==H){plate.width=W;plate.height=H}
     const g=plate.getContext('2d');g.imageSmoothingEnabled=false;
     g.drawImage(art.back,-16+snap(sway*3),0,w*2,h*2);g.drawImage(art.middle,mx,my,w*2,h*2);g.drawImage(art.front,fx,fy,w*2,h*2);
     if(art.cave)g.drawImage(art.cave,fx,0,w*2,h*2);
     const shade=g.createLinearGradient(0,0,0,H);
     shade.addColorStop(0,'#07132e8c');shade.addColorStop(.2,'#07132e10');shade.addColorStop(.62,'#07132e00');shade.addColorStop(1,'#07132ea0');
     g.fillStyle=shade;g.fillRect(0,0,W,H)
   }
   c.drawImage(plate,0,0);
   if(k===0||k===4){
     // Aurora ribbons, strongest at night.
     const force=art.night?'5a':'20';
     for(let x=0;x<W;x+=6)for(let j=0;j<2;j++){
       const y=H*(.17+.05*j+.045*Math.sin(x*.012+t*.22+j*2)+.02*Math.sin(x*.031-t*.3)),n=26+18*Math.sin(x*.05+t*.7+j);
       box(x,y-n,6,n,(k===0?j?'#6fd8ff':'#74ffd0':j?'#c79bff':'#ff9fe0')+(art.night?'26':'0e'));
       box(x,y-5,6,5,(k===0?'#a8ffe6':'#ecc6ff')+force)
     }
   }
   if(art.night){
     const s=t%7;
     if(s<.6)for(let i=0;i<9;i++)box(W*(.85-s*.8)+i*6,H*(.12+s*.2)-i*3,4,2,'#ffffff'+['ee','cc','aa','88','66','4a','33','22','11'][i])
   }
   for(const f of art.falls)for(let i=0;i<13;i++){
     const v=(t*(170+i%3*40)+i*97)%(f.h*2);
     box(mx+f.x*2+i*7%(f.w*2-3),my+f.y*2+v,2,Math.min(9+i%5*5,f.h*2-v),'#ffffffb0')
   }
   for(let j=0;j<4;j++){
     const x=((t*(5+j*2)+j*W*.37)%(W+260))-200,y=H*(.5+j*.075)+p*1.6;
     for(let i=0;i<5;i++)box(x+i*13-(i%2)*8,y+i*3,170-i*22,3,art.night?'#a9c4ff12':'#ffffff1e')
   }
   weather(k,at,t,storm,art)
 }
 function weather(k,at,t,storm,art){
   const count=storm?96:k===1?26:36;
   for(let j=0;j<count;j++){
     const near=j%4===0,speed=near?1.7:1;
     const y=((j*97+t*speed*[storm?190:52,-13,20,42,30][k]+at*(near?26:13))%H+H)%H;
     const x=((j*137+t*(storm?330:16)*speed+Math.sin(t*1.3+j)*22)%W+W)%W;
     if(k===3){
       const flat=Math.sin(t*4+j)>0,tone=['#ffb52e','#ff7a35','#e2402f'][j%3];
       box(x,y,near?9:6,flat?3:near?6:4,tone);box(x+2,y-(flat?1:2),near?4:2,near?9:6,tone);box(x+2,y,2,1,'#fff0b0')
     }else if(k===1){
       const pulse=.5+.5*Math.sin(t*2.4+j*1.7);
       if(pulse>.25){box(x-4,y-4,11,11,pulse>.7?'#f7ff8a30':'#f7ff8a18');box(x-1,y-1,5,5,'#f7ff8a66');box(x,y,3,3,'#fffde0')}
     }else if(k===0)box(x,y,storm?(near?20:13):near?4:2,storm?2:near?4:2,near?'#ffffff':'#e6f6ffc8');
     else if(k===2)box(x,y,near?3:2,near?3:2,art.night?'#ffd9f06a':'#fff0c070');
     else box(x,y,near?3:2,near?5:3,'#e6f8ff96')
   }
 }
 const skins=[
  {snow:true,zone:'ice'},{moss:true,zone:'forest'},{zone:'granite'},{maple:true,zone:'amber'},{basalt:false,zone:'moon',tones:['#fff0ff','#e2a8ea','#9a68c4','#4b3f82']}
 ];
 const logs=new Map();
 function log(x,y,w,i){
   const m=Math.round(w/2),id=m+'/'+i%4;
   if(!logs.has(id)){
     const s=sheet(m+4,28),g=painter(s);let n=i%4*71+m;
     const r=q=>(n=(n*73+41)%997)%q;
     g(1,8,m+2,13,'#1c1a2c');g(2,7,m,15,'#1c1a2c');
     g(2,8,m,13,'#7a3f2a');g(2,8,m,7,'#a65a33');g(2,8,m,3,'#d08a4a');
     for(let j=0;j<m;j+=4){g(3+j,11+r(8),2+r(5),1,'#5a2c26');if(!r(3))g(3+j,14+r(4),2,1,'#c67a42')}
     for(const u of [2,m-3]){g(u,8,5,13,'#1c1a2c');g(u+1,9,3,11,'#f0c07a');g(u+1,12,3,5,'#c98546');g(u+2,13,1,3,'#7a3f2a')}
     for(let j=0;j<m;j++){
       const q=r(8);g(2+j,5,1,4+r(3),'#1f5a48');g(2+j,5,1,2+r(3),'#4fa850');g(2+j,4,1,2,'#a9e060');
       if(q===0)g(2+j,2,1,3,'#7fcb52');if(q===1&&j>4&&j<m-5)g(2+j,9,1,8+r(10),'#3f8f4e');if(q===2&&r(2)){g(1+j,2,3,2,'#ff8f6a');g(2+j,2,1,1,'#fff0d0')}
     }
     logs.set(id,s)
   }
   c.drawImage(logs.get(id),Math.round(x-m-4),Math.round(y-10),2*(m+4),56)
 }
 function platform(k,x,y,w,b,active,t){
   const u=x-w/2;
   if(k===1&&!b.rest)log(x,y,w,b.i);
   else rock(x,y,w,b.rest?b.i+1:b.i,skins[k]);
   if(k===0&&b.i)for(let j=0;j<4;j++){
     const v=u+w*(.14+j*.24),n=11+(b.i*7+j*5)%13;
     box(v,y+21,6,n,'#4f79b4');box(v+1,y+21,4,n-3,'#a9dcff');box(v+1,y+21,2,n-6,'#ffffff')
   }
   if(active){
     box(u-3,y-4,w+6,8,ink);box(u-1,y-2,w+2,4,'#63f0ae');box(u+3,y-2,w-6,2,'#e4fff0');
     const s=Math.floor(t*6)%3;
     for(const d of [-1,1])box(x+d*(w/2+7+s*2)-2,y-3,4,4,'#8fffcb')
   }
   if(b.bonus&&active){
     const s=x+b.shard*(w/2-11),v=y-14+Math.round(Math.sin(t*4)*3);
     for(let j=0;j<4;j++){const a=t*1.6+j*1.571;box(s+Math.cos(a)*17-1,v-7+Math.sin(a)*17-1,3,3,'#fff3a8')}
     text('★',s,v,23,'#ffdc3f')
   }
   if(b.friend&&active){
     const v=y-3-Math.abs(Math.sin(t*3.2))*3;
     drawFriend(c,['hare','tit','bear','fox','owl'][k],x,v+(k===1||k===4?-21:-21),39,t,1);
     text('♥',x+21,y-36+Math.sin(t*4)*2,13,'#ff8fa0',3)
   }
   if(b.rest&&b.i){
     const f=u+15;
     box(f-1,y-50,5,50,ink);box(f,y-49,3,47,'#d99a58');
     for(let j=0;j<26;j+=2){const v=Math.round(Math.sin(t*5-j*.24)*(j*.09));box(f+3+j,y-50+v,2,18,ink);box(f+3+j,y-48+v,2,14,j>19?'#c93a3a':'#ff5f4a')}
     box(f+9,y-44+Math.sin(t*5-2)*1,7,6,'#fff6cc')
   }
 }
 const cards=new Map();
 function postcard(k,tall){
   const id=k+(tall?5:0),high=tall?54:40;
   let tile=cards.get(id);
   if(!tile){
     const art=make(k,190,150,[1,1,0,0,3][k],1);
     tile=sheet(150,high);const g=tile.getContext('2d'),y=[42,58,28,70,30][k];
     for(const part of [art.back,art.middle,art.front])g.drawImage(part,40,y-(tall?10:0),150,high,0,0,150,high);
     tile.setAttribute('aria-hidden','true');cards.set(id,tile)
   }
   return tile
 }
 return {scene,platform,postcard,skins}
})();
