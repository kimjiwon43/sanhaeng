'use strict';
// Keep Wolchulsan's bridge and moon inside the central 156 px portrait crop.
const drawWolchul=(()=>{
 const cache=[],w=1024,h=392,s=Math.sin;
 function paint(i){
   const a=document.createElement('canvas');a.width=w;a.height=h;
   const g=a.getContext('2d'),moon=i===2,bridge=i===1;
   let seed=8191;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const r=(x,y,b,d,color)=>{g.fillStyle=color;g.fillRect(Math.floor(x)+512,Math.floor(y),Math.ceil(b),Math.ceil(d))};
   const sky=g.createLinearGradient(0,0,0,280);
   sky.addColorStop(0,['#188fb8','#505399','#080d37'][i]);
   sky.addColorStop(.55,['#89e0dc','#f29a81','#254c91'][i]);
   sky.addColorStop(1,['#fff7bc','#ffdc89','#b49cd0'][i]);r(-512,0,w,h,sky);
   for(let j=0;j<(moon?1300:70);j++)r(rand()*w-512,rand()*220,1,1,'#fffaeaa9');
   const mx=moon?-38:41,my=moon?88:107;
   for(let k=0;k<6;k++){
     const radius=(moon?21:13)+k*6;
     for(let y=-radius;y<=radius;y++){
       const u=Math.sqrt(radius*radius-y*y);
       r(mx-u,my+y,2*u,1,k?'#fff6be0b':'#fff6cb')
     }
   }
   if(moon)for(let j=0;j<22;j++){
     const x=rand()*26-13,y=rand()*23-10;
     r(mx+x,my+y,2+rand()*4,2+rand()*3,'#dfbe9233')
   }
   for(let j=0;j<89;j++){
     const x=rand()*w-512,y=rand()*112+105;
     for(let n=0;n<8;n++)r(x+rand()*40,y-rand()*7,rand()*35+7,1+rand()*2,moon?'#eacafd18':'#fffbd134')
   }
   const palette=[['#75b9ba','#498d99','#31747d','#1e5867'],['#c2878a','#9e7586','#6c6483','#4e516d'],['#545e9b','#374e88','#233d72','#112955']][i];
   for(let j=0;j<4;j++)for(let x=-512;x<512;x++){
     const y=147+j*28+s(x*.028+j*4)*17+s(x*.071+j)*7+s(x*.31)*1.7+rand()*3;
     r(x,y,1,300,palette[j])
   }
   if(!i){
     for(let j=0;j<28;j++){
       const y=231+j*6;
       for(let x=-520;x<520;){
         const b=9+rand()*46;
         r(x,y,b,5,['#cebc47','#abb545','#709b45','#85b6a2','#e1a647'][Math.floor(rand()*5)]);
         r(x,y,b,1,'#fff1a555');x+=Math.ceil(b)+1
       }
       r(s(j*.36)*30-10,y,4+j*.6,6,'#cde1b0')
     }
   }
   const stone=moon?['#101f40','#172a55','#233d6c','#385481','#8da1c6']:bridge?['#362f4b','#54445d','#885d67','#bd7f72','#ffd192']:['#1d444f','#416369','#5b8687','#89ae98','#d2dabe'];
   function tower(x,y,b,dir){
     for(let v=0;v<h-y;v++){
       const width=Math.round(b*Math.min(1.6,Math.sqrt((v+1)/25))*(1+.1*s(v*.07)))+rand()*2;
       const u=x+dir*v*.095;
       for(let j=-width;j<width;j+=2){
         const p=j+v*.051+s(v*.09);
         let tone=Math.floor(1.9-dir*j/width+s(p*.43)*.81+s(p*1.7)*.55+rand()*.4-v/145);
         if(j*dir<-width+3||v<4)tone=4;
         r(u+j,y+v,2,1,stone[Math.max(0,Math.min(4,tone))])
       }
       if(v>28&&rand()<.17){
         for(let j=0;j<7;j++)r(u-width*dir+rand()*9-6,y+v-rand()*3,4,3,moon?'#162845':j<4?'#214c48':'#476848')
       }
     }
   }
   for(const d of [-1,1]){
     tower(d*107,109+d*22,29,d);tower(d*84,145-d*19,18,d);
     tower(d*72,(bridge?164:225)+d*14,15,d)
   }
   if(bridge){
     for(let x=-56;x<=56;x++){
       const y=198-9*(x/56)**2;
       r(x,y,1,5,'#62233b');r(x,y,1,2,'#ff6140');
       r(x,y-10,1,2,'#bc3029');r(x,y-11,1,1,'#ffb759');
       if(x%4===0)r(x,y-10,1,11,'#b73532')
     }
     for(let d of [-1,1]){r(d*54-2,169,5,25,'#942439');r(d*54,169,2,22,'#ff8045')}
   }
   for(let x=-512;x<512;x++){
     const y=(moon?228:295)+25*s(x*.05)+40*Math.cos(x*.015)+rand()*6;
     r(x,y,1,h,moon?'#0f2344':'#184843')
   }
   if(!i)for(const d of [-1,1])for(let j=0;j<6;j++){
     const u=d*(53+8*j),top=146+rand()*100;
     for(let y=top;y<h;y++){
       const x=u+d*(y-top)*.07;
       r(x,y,5,1,'#0b393a');r(x,y,1,1,'#8cbb57');
       if(Math.floor(y)%24===0){
         r(x-1,y,7,2,'#487f48');
         for(let k=0;k<7;k++)for(let n=0;n<16;n++)r(x-d*n*(.4+k*.17),y-n*s(k)-3,2,1+2*s(n*.2),k%2?'#296849':'#165747')
       }
     }
   }
   r(-512,0,w,h,'#0b183336');return a
 }
 return (c,W,H,k,t)=>{
   const ramp=x=>Math.min(1,Math.max(0,x)),q=ramp((k-9)/5)+ramp((k-24)/6),i=Math.floor(q),z=Math.max(W/w,H/360);
   const draw=j=>c.drawImage(cache[j]??=paint(j),Math.round((W-w*z)/2),Math.round((k-39)*z*.74),Math.ceil(w*z),Math.ceil(h*z));
   c.save();c.imageSmoothingEnabled=false;draw(i);
   if(q>i){c.globalAlpha=q-i;draw(i+1)}
   for(let j=0;j<48;j++){
     c.globalAlpha=.45+.35*s(t*2+j);
     c.fillStyle=q>1?'#c8faff':'#ffefa3';
     c.fillRect(Math.round((j*137+W+14*s(t+j))%W),Math.round(H-(j*103+t*12)%H),3,3)
   }
   c.restore()
 }
})();
