'use strict';
// Pixel landscapes. Rasterize the static strata once per mountain, altitude and viewport.
const RangeArt=(()=>{
 const palettes=[
 ['#2462aa','#75cafa','#ffedc6','#8bbce2','#537ead','#304c80','#152e59','#a2f5ff'],
 ['#196977','#95dbc2','#fff3af','#79bba0','#398b7b','#235766','#142e41','#c9f77c'],
 ['#693c83','#f08a70','#ffe487','#c67d78','#875478','#473458','#231f3d','#ffb36b'],
 ['#164c89','#68bcdc','#ffefc4','#b49277','#874649','#58293f','#291c34','#ffc34b'],
 ['#344084','#8698e1','#ffd7dd','#928bc8','#625fa4','#363967','#20234a','#9deafa']
 ];
 let cache='',art;
 function make(k,w,h,zone,route){
   const img=document.createElement('canvas');img.width=w;img.height=h;
   const g=img.getContext('2d'),pal=palettes[k];
   let seed=4821+k*67+route*109;
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   function rect(x,y,u,v,color){g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(u),Math.ceil(v))}
   function disc(x,y,r,color){
     for(let j=-r;j<=r;j++){const dx=Math.sqrt(r*r-j*j);rect(x-dx,y+j,2*dx+1,1,color)}
   }
   const sky=g.createLinearGradient(0,0,0,h*.67);
   const night=route===8||zone===3;
   sky.addColorStop(0,night?'#171b4b':pal[0]);sky.addColorStop(.54,night?'#695494':pal[1]);sky.addColorStop(1,night?'#f8ac8b':pal[2]);
   rect(0,0,w,h,sky);
   const sx=w*(route%2?.74:.24),sy=h*(.23+.03*zone);
   for(let i=4;i>0;i--)disc(sx,sy,15+i*5,'#fff6b111');
   disc(sx,sy,16,night?'#fff8da':'#fff3b1');
   if(k===0||k===4){
     for(let x=0;x<w;x++){
       const y=h*(.21+.07*Math.sin(x*.046+zone)+.03*Math.sin(x*.092));
       for(let j=0;j<6;j++)rect(x,y-j*3,1,4,(k===0?'#7affe7':'#e6abff')+['48','38','27','19','10','08'][j])
     }
   }
   if(night)for(let i=0;i<120;i++)rect(rand()*w,rand()*h*.47,1,1,'#fffdee99');
   for(let i=0;i<w/7;i++){
     const x=rand()*w,y=rand()*h*.34+h*.11;
     for(let j=0;j<6;j++)rect(x+rand()*28,y+rand()*7,rand()*28+6,1+rand()*2,'#fff7d829')
   }
   function pine(x,y,n,snow){
     rect(x-1,y-n,3,n,pal[6]);
     for(let i=0;i<n*.78;i++){
       const d=Math.floor(i*.32*(.7+rand()*.4)+i%7*.28);
       rect(x-d,y-n+i,2*d+1,1,pal[6]);
       rect(x-d,y-n+i,d,1,snow&&i%8<3?'#daf8ff':k===1?'#278060':'#335569')
     }
   }
   function maple(x,y,n){
     rect(x-2,y-n,4,n,'#401f38');
     for(let i=0;i<24;i++){
       const u=x+(rand()-.5)*n,v=y-n+rand()*n*.42,r=Math.floor(3+rand()*n*.14);
       disc(u,v,r,['#762238','#a72429','#db3925','#f76522'][i%4]);
       rect(u-r*.5,v-r,r,2,'#ffb333')
     }
   }
   // Four silhouettes with irregular facets and ridge light.
   for(let layer=0;layer<4;layer++){
     let lastY=0;
     for(let x=0;x<w;x++){
       const z=x/(25+layer*9)+route+2.8*layer;
       const edge=Math.abs(x/w-.5)*2;
       const peak=k===2||k===4?Math.pow(Math.abs(Math.sin(z*1.22)),.32):Math.abs(Math.sin(z*.77));
       const y=Math.floor(h*(.31+layer*.126+peak*.16+.043*Math.sin(z*2.6)-edge*.125)+rand()*3);
       const tone=pal[3+layer];
       rect(x,y,1,h-y,tone);
       if(y<lastY||Math.sin(z*8)>0)rect(x,y,1,12+rand()*26,'#fff1dc23');
       if(k===0||k===2||k===4){
         const depth=k===0?Math.max(1,h*(.46+layer*.104)-y):1;
         rect(x,y,1,depth+rand()*3,k===0?'#e6f6ff':pal[2]+'73');
         if(k===0&&rand()<.3)rect(x,y+depth,1,rand()*9,'#ccefff')
       }
       if((k===1||k===3)&&rand()<.24)rect(x,y-3,2,6,k===1?'#7fc179':'#e75b36');
       lastY=y
     }
   }
   if(k===2||k===4){
     for(let i=0;i<w/44;i++){
       const x=rand()*w,y=h*(.23+rand()*.32),d=10+Math.floor(rand()*19);
       for(let j=-d;j<=d;j++){
         const top=y+Math.abs(j)*1.1+rand()*5+Math.sin(j*.54)*4;
         rect(x+j,top,1,h*.75-top,j<0?pal[4]:pal[5]);
         rect(x+j,top,1,rand()*42,j<0?'#ffe08a55':'#ad9dd244');
         if(j%4===0)rect(x+j,top+7,1,rand()*80,'#180e3c4d')
       }
       pine(x,y+4,14,false)
     }
   }
   // A suspended footbridge between the spires, and a cedar pavilion mirrored in the lake.
   if(k===2){
     for(let i=0;i<w;i++){
       const y=h*(.48-zone*.037)+Math.sin(Math.PI*i/w)*16;
       rect(i,y,1,3,pal[6]);rect(i,y-7,1,1,pal[5]);
       if(i%7===0)rect(i,y-7,1,9,pal[6])
     }
   }
   if(k===3){
     const u=w*(zone%2?.2:.76),v=h*.69;
     for(let j=-12;j<=12;j+=6)rect(u+j,v-18,3,18,'#642535');
     rect(u-16,v-6,32,3,'#ff994b');
     for(let j=-20;j<=20;j++)rect(u+j,v-26+Math.abs(j)*.45-(Math.abs(j)>16?3:0),1,5,'#191d39');
     rect(u-1,v-31,2,6,'#ffd679');
     for(let i=0;i<w/5;i++)maple(rand()*w,h*.69,10+rand()*21);
     const y=Math.floor(h*.69);
     for(let i=0;i<h-y;i++){
       g.drawImage(img,0,y-1-Math.floor(i*.62),w,1,Math.sin(i*2)*3,y+i,w,1);
       rect(0,y+i,w,1,'#16395993');
       rect(rand()*w,y+i,rand()*17,1,'#ffbb6366')
     }
   }
   if(k===1||k===4){
     for(let side of [-1,1]){
       const x=w*(side<0?.13:.85),y=h*(k===1?.6:.34);
       const size=k===1?8:19;
       for(let i=0;i<size;i++){
         rect(x+i,y+rand()*6,1,h,i%4===0?'#f8ffff':'#79cbe6');
         rect(x+i,y+rand()*18,1,rand()*65,'#b6ffff')
       }
       for(let i=0;i<20;i++)disc(x+rand()*size*2-size*.5,h*.8+rand()*12,4,'#b9efff44')
     }
   }
   if(k===1){
     const x=w*(zone%2?.19:.72),y=h*.56;
     rect(x-24,y,48,17,'#812f24');
     for(let i=-18;i<20;i+=9)rect(x+i,y+2,6,13,'#ffdf85');
     for(let i=-30;i<=30;i++)rect(x+i,y-12+Math.abs(i)*.35-(Math.abs(i)>24?4:0),1,7,'#182d45');
     rect(x-26,y+16,52,4,'#a1ada4')
   }
   for(const sign of [-1,1]){
     for(let i=0;i<17;i++){
       const x=(sign===1?w:0)-sign*rand()*w*.19,y=h*(.72+rand()*.38);
       if(k===3)maple(x,y,20+rand()*56);
       else pine(x,y,19+rand()*(k===1?118:70),k===0)
     }
   }
   const shade=g.createLinearGradient(0,h*.4,0,h);
   shade.addColorStop(0,'#09122d00');shade.addColorStop(1,'#071329b3');rect(0,0,w,h,shade);
   return img
 }
 function scene(k,r,index,t,storm=false){
   const zone=Math.min(3,Math.floor(index/24)),id=[k,r,zone,W,H].join('/');
   if(id!==cache){art=make(k,Math.ceil(W/3)+16,Math.ceil(H/3)+24,zone,r);cache=id}
   c.drawImage(art,-24+Math.sin(t*.09)*14,-72+index*.68,W+48,H+72);
   if(k===4&&Math.floor(index/12)%2===1){
     for(let i=0;i<W;i+=10){
       const h=H*(.16+.05*Math.sin(i*.04))+(i*7%29);
       box(i,0,10,h,'#202042');box(i,h-6,10,6,'#484d87');
       if(i%50===0)box(i,h,5,14,'#a1edff')
     }
   }
   if(k===1||k===4)for(const sign of [-1,1]){
     const x=(sign<0?.13:.85)*(W+48)-24+14*Math.sin(t*.09);
     for(let i=0;i<23;i++){
       const v=(t*178+i*117)%(H*.32);
       box(x+(i*13%(k===4?51:20)),H*(k===4?.37:.63)+v,3,7+i%18,'#eeffff99')
     }
   }
   for(let j=0;j<(storm?98:34);j++){
     const x=((j*137+t*(storm?310:18)+Math.sin(t+j)*21+W)%W);
     const y=(j*97+t*(k===0?66:32)+index*8)%H;
     if(k===3){box(x,y,7,4,'#ff763e');box(x+2,y-3,3,9,'#ffb42e')}
     else if(k===1){box(x,y,4,4,'#fff598');box(x-3,y-3,10,10,'#fff58433')}
     else box(x,y,storm?15:3,3,k===2?'#ffba785e':'#eaffffac')
   }
 }
 function platform(k,x,y,w,b,active,t){
   const u=x-w/2,tone=palettes[k][7];
   if(k===1||k===4){
     if(k===4){
       for(let i=0;i<w;i+=12){box(u+i,y,11,14,ink);box(u+i+1,y+2,9,9,'#ae6745')}
       for(const j of [u,u+w-5]){box(j,y-18,5,28,ink);box(j+1,y-15,3,16,'#ffa975')}
     }else{
       box(u,y,w,15,ink);box(u+2,y+3,w-4,9,'#ac6335');
       for(let j=0;j<5;j++)box(u+7+j*w/5,y+5,8,3,'#efae55');
       box(u+9,y+12,3,19,'#5aaf4a');box(u+w-14,y+12,3,28,'#5aaf4a')
     }
   }else{
     for(let j=0;j<w;j+=7){
       const h=16+Math.round(Math.sin(j*9+b.i)*6)+Math.min(j,w-j)*.39;
       box(u+j,y,8,h,ink);box(u+j+1,y+3,6,h-7,palettes[k][5]);
       if(k===0&&j%3===0)box(u+j+2,y+7,4,h+2,'#86c8e5')
     }
   }
   box(u-2,y-4,w+4,9,ink);box(u,y-2,w,5,active?'#82f6bd':tone);
   box(u+4,y-2,w-8,2,'#fffce3');
   if(b.bonus&&active){
     const s=x+b.shard*(w/2-11);
     text('★',s,y-12+Math.sin(t*4)*3,20,'#ffcf48')
   }
   if(b.friend&&active)drawFriend(c,['hare','tit','bear','fox','owl'][k],x,y-24,39,t,1);
   if(b.rest&&b.i){box(x-42,y-47,4,45,ink);box(x-38,y-47,23,15,'#ff654c');box(x-34,y-43,6,6,'#fff9cc')}
 }
 function postcard(k){
   const img=make(k,180,133,0,1);
   const tile=document.createElement('canvas');tile.width=160;tile.height=42;
   tile.getContext('2d').drawImage(img,k===1?0:20,k===1?43:k===3?56:27,160,42,0,0,160,42);
   tile.setAttribute('aria-hidden','true');return tile
 }
 return {scene,platform,postcard}
})();
