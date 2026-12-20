'use strict';
// Hand-built skyline layers. Logical coordinates start at the upper left.
const drawLandmarks=(()=>{
 const bank=new Map();
 function plate(id,w,h,paint){
   if(bank.has(id))return bank.get(id);
   const a=document.createElement('canvas');a.width=w;a.height=h;
   const g=a.getContext('2d');let state=9221;
   const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
   const r=(x,y,b,d,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(b),Math.ceil(d))};
   paint(r,rnd,g);
   const fade=g.createLinearGradient(0,h*(id==="cloud"?.31:.63),0,h*(id==="cloud"?.66:.91));
   fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
   g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,w,h);
   const side=g.createLinearGradient(0,0,w,0);
   side.addColorStop(0,'#fff0');side.addColorStop(.18,'#fff');
   side.addColorStop(.82,'#fff');side.addColorStop(1,'#fff0');
   g.fillStyle=side;g.fillRect(0,0,w,h);
   bank.set(id,a);return a
 }
 function ridge(id){
   return plate(id,230,220,(r,N)=>{
     const warm=id==='sun';
     const granite=warm?['#494b77','#756488','#af8292','#eda783','#ffda9b','#fff0bf']:['#374f6e','#607990','#879eac','#aebdc1','#d3d3c5','#fff0c6'];
     const leaf=warm?['#363e61','#524661','#985452','#d77841','#ffbe5f']:['#163f50','#205c62','#458065','#7fa852','#cada68'];
     function crown(x,y,w,h,l){
       for(let v=-h;v<=h;v++){
         const half=Math.round(w*Math.sqrt(1-v*v/(h*h+1)));
         for(let u=-half;u<=half;u+=2){
           if(N()<.13)continue;
           const tone=Math.min(4,Math.max(0,Math.floor(l-.9*v/h-.65*u/w+N()*1.5)));
           r(x+u,y+v,2,2,leaf[tone])
         }
       }
     }
     function pine(x,y,s){
       for(let i=0;i<19;i++){
         const u=x+Math.sin(i*.29)*s*2+i*s*.27,v=y-i*s;
         r(u,v,s+1,s+1,'#473d42');
         if(i===8||i===13||i===18){
           const dx=i===13?-8:6;
           for(let j=0;j<8;j++)r(u+dx*j*s/8,v-j*.42*s,s+1,s,'#423944');
           crown(u+dx*s,v-5*s,8*s,3*s,1.4)
         }
       }
     }
     function dome(cx,top,width,steep){
       for(let i=-width;i<=width;i++){
         const z=i/width,edge=top+steep*(1-Math.sqrt(1-z*z))+.8*Math.sin(i*.5)+N()*2;
         for(let y=Math.floor(edge);y<203;y++){
           const j=y-edge,u=i+.11*j+2*Math.sin(y*.065);
           const vein=Math.sin(u*.68)+.46*Math.sin(u*1.9)+.36*Math.sin(y*.23+u*.08);
           const face=3.05-1.48*z+vein*.54-j*.017+(j<4?.93:0);
           r(cx+i,y,1,1,granite[Math.max(0,Math.min(5,Math.floor(face+N()*.56)))]);
         }
         if(i%4===0)crown(cx+i,top+68-z*9+N()*17,8,9,1.3)
       }
     }
     dome(66,58,56,78);dome(156,42,52,68);dome(114,17,38,81);
     dome(81,70,28,55);dome(173,80,33,65);
     pine(135,53,.64);pine(92,42,.55);pine(61,65,.7);
     for(let j=0;j<175;j++){
       const x=N()*230,y=115+Math.sin(x*.07)*13+N()*85;
       crown(x,y,4+N()*10,5+N()*8,y<139?2:1)
     }
     pine(46,120,1);pine(82,114,.9);pine(147,130,1.1);pine(189,117,.85)
   })
 }
 function fortress(){
   return plate('gate',210,150,(r,N)=>{
     for(let x=0;x<210;x+=2){
       const y=65+Math.abs(x-81)*.34+3*Math.sin(x*.13);
       r(x,y,2,150,'#1d5051');
       for(let j=0;j<44;j+=5)r(x-3,y-8+N()*10+j,6,9,['#346357','#468352','#62994f','#90b746'][Math.floor(N()*4)])
     }
     for(let j=0;j<5;j++)for(let x=0;x<192;x+=8){
       const u=x+(j%2)*4,v=52+j*5+Math.abs(x-74)*.29;
       r(u,v,8,7,'#415361');r(u,v,7,4,['#7c9090','#9faaa0','#bfb89b'][Math.floor(N()*3)]);
       if(!j){r(u,v-4,6,4,'#9ba799');r(u,v-5,6,1,'#dcc8a0')}
     }
     r(47,46,55,32,'#435363');
     for(let j=0;j<6;j++)for(let i=0;i<6;i++)r(48+9*i,47+5*j,8,4,N()>.4?'#b4b49f':'#899993');
     for(let i=-9;i<=9;i++)r(75+i,65-Math.sqrt(81-i*i),1,23,'#223e49');
     r(51,29,48,17,'#245668');r(50,43,50,3,'#dc934d');
     for(let i=52;i<100;i+=9){r(i,29,3,14,'#b4492c');r(i,30,1,12,'#f79b4a');r(i+3,32,5,2,'#79ae83')}
     for(let i=-38;i<=38;i++){
       const a=Math.abs(i),y=a<18?17:17+(a-18)*.73-Math.max(0,a-29)*1.32;
       const e=29-Math.floor((a/38)**4*6);
       r(75+i,y,1,e-y+3,'#1c344d');r(75+i,y,1,2,'#adc6ba');
       if(i%3===0)r(75+i,y+2,1,Math.max(1,e-y-2),'#4c7581');
       r(75+i,e,1,1,'#ecba62')
     }
     r(69,29,13,5,'#253947');r(71,30,2,2,'#f9d374');r(75,30,2,2,'#f9d374');r(79,30,2,2,'#f9d374');
     for(let j=0;j<480;j++){
       const x=N()*210,y=80+Math.abs(x-80)*.29+N()*50;
       r(x,y,4+N()*6,7,['#306354','#287264','#619847','#9fb949'][j%4])
     }
   })
 }
 function mist(){
   return plate('cloud',240,66,(r,N)=>{
     for(let i=0;i<85;i++){
       const x=N()*240,y=15+N()*21,w=8+N()*31;
       for(let j=-5;j<6;j++){
         const dx=w*Math.sqrt(1-j*j/32);
         r(x-dx,y+j,2*dx,2,j<0?'#fff9e7':'#d2eff3')
       }
     }
   })
 }
 return function drawLandmarks(c,W,H,k,t,mode){
   const base=mode==='home'||mode==='hut'||mode==='pets'||mode==='shop';
   const summit=mode==='photo'||mode==='win';
   const a=Math.min(1,Math.max(0,(k-9)/7)),b=Math.min(1,Math.max(0,(k-22)/7));
   const size=Math.min(H*.0023,W/285),edge=Math.min(W*.32,397);
   const draw=(sprite,x,y,s,alpha)=>{
     if(alpha<=0)return;
     c.globalAlpha=alpha;
     c.drawImage(sprite,Math.round(x),Math.round(y),Math.round(sprite.width*s),Math.round(sprite.height*s))
   };
   c.save();c.imageSmoothingEnabled=false;
   const x=W*.5+edge-size*113;
   draw(ridge('blue'),x,H*(base?.326:.215)+k*3,size,.87-b*.45);
   if(b>0)draw(ridge('sun'),W*.5-edge-size*120,H*.16+(k-22)*4,size*1.17,.9*b);
   if(!base&&k<16)draw(fortress(),W*.5-edge-size*84,H*.35+k*14,size*1.08,(1-a)*.96);
   if(a>0)for(let i=0;i<3;i++){
     const u=W*.5+(i-1)*W*.41+Math.sin(t*.09+i*2)*38;
     draw(mist(),u-size*130,H*(.5+i*.09)+Math.sin(t*.15+i)*6,size*1.32,a*(summit?.58:.38))
   }
   c.restore()
 }
})();
