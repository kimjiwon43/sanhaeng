'use strict';
// Three elevation bands. Anchor the crater to the centre on narrow screens.
const drawHalla=(()=>{
 const cache=[],w=1024,h=384,m=w/2,s=Math.sin;
 function paint(stage){
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const g=tile.getContext('2d');let seed=31459;
   const rand=n=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n);
   const r=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))};
   function oval(x,y,a,b,color){
     for(let i=-b;i<=b;i++){const u=Math.sqrt(1-i*i/(b*b))*a;r(x-u,y+i,2*u+1,1,color)}
   }
   const peak=stage===2,forest=stage===1;
   const sky=g.createLinearGradient(0,0,0,164);
   sky.addColorStop(0,peak?'#593e94':'#2075bf');sky.addColorStop(.55,peak?'#fa8a91':'#64d9eb');sky.addColorStop(1,peak?'#ffe8a3':'#fff8cd');r(0,0,w,h,sky);
   for(let j=4;j>0;j--)oval(m+39,87,13*j,13*j,'#fff6aa1a');
   oval(m+39,87,13,13,'#fff9ce');
   for(let i=0;i<42;i++){
     const x=rand(w),y=56+rand(90);
     for(let j=0;j<11;j++){
       const u=x+rand(55),a=4+rand(13);
       oval(u,y-a*.43,a,Math.ceil(a*.63),'#fff9ea95');
       r(u-a,y-1,2*a,2,peak?'#ffd6a4':'#c5f2ff')
     }
   }
   r(0,147,w,98,peak?'#887aaa':'#249dbe');
   for(let i=0;i<1700;i++)r(rand(w),147+rand(68),rand(12)+1,1,'#b3ffff60');
   for(let layer=0;layer<4;layer++){
     const top=layer*36+(forest?126:173);
     for(let x=0;x<w;x++){
       const z=x-m,q=x/57+layer*4.9;
       const y=top+21*s(q)+6*s(q*2.3)+rand(3);
       const base=['#51899e','#317b78','#306350','#17494c'][layer];
       r(x,y,1,h,base);
       r(x,y,1,4+rand(5)+7*(1+s(q+1)),['#70b8ae','#8cbd61','#6a9e46','#569541'][layer]);
       if(layer>0)for(let i=0;i<9;i++)r(x,y+rand(36),rand(4)+1,1,'#ebf08336')
     }
   }
   if(peak){
     // Broken basalt rim and blue reflecting pool.
     for(let x=0;x<w;x++){
       const z=x-m,p=z*.086;
       const y=139+13*s(p)+7*s(p*2.4)+2*s(p*6)+rand(4);
       const depth=43+rand(9)+12*s(p*1.4);
       r(x,y,1,h,'#443954');
       r(x,y,1,depth+18,'#69526a');
       r(x,y,1,depth, s(p*3)+s(p*7.3)>.3?'#c37768':'#8f5861');
       r(x,y,1,3+rand(5),'#ffbe77');
       for(let i=0;i<9;i++)r(x,y+rand(50),2,1,'#f5a68552')
     }
     oval(m,216,109,46,'#926b68');oval(m,216,95,39,'#ffcb82');
     oval(m,216,90,37,'#7fe2cf');oval(m,214,86,35,'#1c8eaa');oval(m,207,80,28,'#316697');
     for(let i=0;i<400;i++){
       const y=rand(58)-29,x=(rand(140)-70)*Math.sqrt(1-y*y/900);
       r(m+x,215+y,1+rand(9),1,Math.abs(x-32)<rand(20)?'#ffd290':'#9ce1f659')
     }
     for(let x=0;x<w;x++){
       const y=263-43*Math.min(1,Math.abs(x-m)/120)+9*s(x/32)+rand(4);
       r(x,y,1,h,'#34334d');r(x,y,1,15+rand(24),'#554256');r(x,y,1,8+rand(6),'#ad7459')
     }
   }
   if(forest)for(let row=0;row<3;row++)for(let x=0;x<w;x+=6+rand(12)){
     const y=229+row*34+16*s(x*.04),a=24+rand(58);
     r(x,y-a,2,a,'#402d39');
     for(let j=0;j<a;j++){
       const u=(1+j*.17)*(1-(j%9)/17)+rand(3);
       r(x-u,y-a+j,2*u,2,['#236268','#104350','#183746'][row]);
       r(x-u,y-a+j,u*.78,1,j%9<3?'#90c682':'#398477')
     }
   }
   for(let x=0;x<w;x++){
     const y=278+17*s(x*.028)+9*s(x*.047)+rand(6);
     r(x,y,1,h,peak?'#423450':'#305842');
     for(let j=0;j<16;j++){
       const v=y+rand(110),u=rand(4)+1;
       r(x,v,u,5,peak?'#795474':'#72a248');
       if(rand(5)<3)r(x,v,u,rand(3)+1,(forest||peak?['#f54b9d','#e782c2','#ffb6de']:['#ffce24','#ff9834','#fff27f'])[rand(3)])
     }
   }
   const shade=g.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'#13194230');shade.addColorStop(.42,'#27224136');shade.addColorStop(1,'#17173bba');
   r(0,0,w,h,shade);
   return tile
 }
 return (c,W,H,k,t)=>{
   const q=Math.min(1,Math.max(0,(k-10)/7))+Math.min(1,Math.max(0,(k-26)/8));
   const band=Math.floor(q),scale=Math.max(W/w,H/356),width=Math.ceil(scale*w);
   const layer=i=>c.drawImage(cache[i]??=paint(i),Math.floor((W-width)/2),Math.round((k-45)*.59*scale),width,Math.ceil(h*scale));
   c.save();c.imageSmoothingEnabled=false;layer(band);
   if(q>band){c.globalAlpha=q-band;layer(band+1)}
   c.globalAlpha=.72;
   for(let i=0;i<36;i++){
     const x=Math.floor((W+173*i+20*t+22*s(i+t))%W),y=Math.floor((71*i+14*t+4*k)%H);
     c.fillStyle=q<.7?'#ffec6e':'#ffb7cb';c.fillRect(x,y,4,3);c.fillRect(x+2,y-2,3,2)
   }
   c.restore()
 }
})();
