'use strict';
// Keep the cascade and the rising sun in the central portrait crop.
const drawJiri=(()=>{
 const cache=[],w=1024,h=384,s=Math.sin;
 function paint(band){
   const a=document.createElement('canvas');a.width=w;a.height=h;
   const g=a.getContext('2d'),peak=band===2,low=!band;
   let seed=1887;
   const rand=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)*n/4294967296);
   const r=(x,y,b,d,p)=>{g.fillStyle=p;g.fillRect(Math.round(x),Math.round(y),Math.ceil(b),Math.ceil(d))};
   function oval(x,y,b,d,p){
     for(let j=-d;j<=d;j++){
       const u=Math.sqrt(1-j*j/(d*d))*b;r(x-u,y+j,u*2+1,1,p)
     }
   }
   const sky=g.createLinearGradient(0,0,0,195);
   const colors=peak?['#292e72','#b15c9a','#fda267','#ffe596']:low?['#124775','#168799','#8adbbc','#ededa1']:['#163677','#3769b8','#7acbea','#fff6cd'];
   colors.forEach((v,i)=>sky.addColorStop(i/3,v));r(0,0,w,h,sky);
   for(let i=0;i<300;i++)r(rand(w),rand(94),1,1,'#ffffde91');
   if(!low){
     for(let i=0;i<7;i++)oval(554,112,77-i*9,77-i*9,'#ffde9020');
     oval(554,112,18,18,'#fff3be');
     for(let i=0;i<84;i++)r(rand(w),82+rand(58),10+rand(48),1+rand(2),'#fff4ce59')
   }
   const shades=peak?['#e8927b','#bb6a74','#8e556f','#594361','#3b3353','#202942']:low?['#78c4aa','#589f91','#337f7f','#225568','#183a4a','#102737']:['#89bad4','#628fc2','#426ead','#3e548a','#303e66','#172e48'];
   const line=(x,i)=>143+i*30+20*s(x*.021+i*4)+8*s(x*.058-i)+3*s(x*.147)+2*s(x*.31+i);
   for(let i=0;i<6;i++){
     if(!low&&i>=2&&i<5){
       const y=118+i*31;
       r(0,y,w,25,peak?'#f09b87':'#98b6da');
       for(let j=0;j<155;j++){
         const x=rand(w),v=y-rand(11),b=rand(18)+9,d=rand(8)+4;
         oval(x,v,b,d,peak?'#ffc68b':'#ffefd7');
         oval(x,v+3,b,d,peak?'#eb9b98':'#c2d6e8')
       }
     }
     for(let x=0;x<w;x++){
       const y=line(x,i)+rand(3);
       r(x,y,1,h-y,shades[i]);
       if(i>1&&line(x+3,i)<y)r(x,y,1,rand(9),peak?'#ffaf745e':'#9ad3d454');
       if(i>2&&x%4===0){
         const d=rand(4*i)+4;
         for(let j=0;j<5;j++)r(x-j,y-d+j*d/5,j*2+1,d/4+1,shades[i])
       }
     }
   }
   if(low){
     for(let i=0;i<4;i++){
       const y=168+i*36;
       for(let x=0;x<w;x+=7){
         const top=y+rand(8)-Math.min(57,Math.abs(x-525)*.6);
         r(x,top,9,60,'#213946');r(x+1,top,6,rand(35)+19,'#315258');r(x+1,top,7,9,'#48814d');r(x,top,7,2,'#94bc56')
       }
     }
     for(const side of [-1,1]){
       for(let i=0;i<170;i++){
         const x=525+side*(43+rand(114)),y=rand(235)+58;
         oval(x,y,rand(20)+7,10,'#12453e');
         for(let j=0;j<11;j++)r(x+rand(24)-12,y-rand(10)-2,rand(7)+2,rand(5)+2,['#19604b','#25714f','#47944e','#739e48'][rand(4)])
       }
     }
     for(let x=-19;x<=19;x++){
       const y=162+rand(4);
       r(525+x,y,1,270-y,'#4ea7ac');r(525+x,y,1,rand(61)+43,['#a4ded4','#65b6c5','#cef2de'][rand(3)])
     }
     for(let j=0;j<42;j++)oval(495+rand(60),266+rand(9),6,4,'#b1dfd5');
     for(let y=272;y<h;y++){const b=49+(y-272)*.48+6*s(y*.24);r(525-b,y,b*2,1,'#237487');r(482+rand(73),y,rand(16)+3,1,'#579c9b')}
   }
   const shade=g.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'#14203935');shade.addColorStop(.33,'#13203d22');shade.addColorStop(1,'#102139aa');r(0,0,w,h,shade);
   return a
 }
 return function drawJiri(c,W,H,k,t){
   const q=Math.min(1,Math.max(0,(k-11)/7))+Math.min(1,Math.max(0,(k-30)/8));
   const i=Math.floor(q),z=Math.max(W/w,H/356),x=Math.floor((W-w*z)/2),y=Math.floor((k-48)*.54*z);
   const layer=j=>c.drawImage(cache[j]??=paint(j),x,y,Math.ceil(w*z),Math.ceil(h*z));
   c.save();c.imageSmoothingEnabled=false;layer(i);
   if(q>i){c.globalAlpha=q-i;layer(i+1)}
   if(q<1){
     c.globalAlpha=(1-q)*.57;c.fillStyle='#e8fff9';
     for(let j=0;j<29;j++)c.fillRect(x+(507+j*11%37)*z,y+(169+(t*64+j*37)%89)*z,z,(3+j%6)*z)
   }
   c.globalAlpha=.65;
   for(let j=0;j<44;j++){
     c.fillStyle=q<1?'#e5ff86':'#ffecbe';
     c.fillRect((W+173*j+22*t+18*s(j+t))%W,H-((j*73+t*14)%H),3,3)
   }
   c.restore()
 }
})();
