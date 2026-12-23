'use strict';
// Fixed-size pixel stamps keep viewport rotation and long climbs allocation-free.
const Weather=(()=>{
 const bank=new Map();
 const palette=[
   ['#74455b','#d35e87','#ff92b9','#ffc7da','#fff1df'],
   ['#103b48','#196150','#439746','#87bc45','#e6ed7b'],
   ['#6e2941','#af342e','#ec5b27','#ff9b26','#ffe37b'],
   ['#24334d','#304764','#669cc0','#b3dff2','#f5ffff']
 ];
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function stamp(key,w,h,paint){
   if(bank.has(key))return bank.get(key);
   const a=document.createElement('canvas');a.width=w;a.height=h;
   const g=a.getContext('2d');let seed=9827;
   const rnd=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)%n);
   paint((x,y,b,d,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),b,d)},rnd);
   bank.set(key,a);return a
 }
 function frond(s){
   return stamp(s,50,74,(r,n)=>{
     const p=palette[s];
     for(let j=0;j<4;j++){
       const len=45-j*9;
       for(let i=0;i<len;i++){
         const y=8+j*15+i*(.18+j*.11)+Math.sin(.18*i+j)*3;
         r(i,y,2,Math.max(1,5-(i>>3)),'#352438');
         if(i%4)continue;
         for(let k=0;k<5;k++){
           const x=i+n(12)-6,v=y+n(12)-7;
           if(s===3){
             r(x,v,2,5,p[1]);r(x-1,v-1,5,2,p[3]);r(x,v-2,4,1,p[4]);
           }else{
             r(x-2,v,6,3,p[0]);r(x-1,v-2,4,4,p[1+n(2)]);
             r(x,v-3,3,2,p[3+n(2)]);r(x-2,v-1,2,2,p[2]);
             if(!s)r(x+1,v,1,1,'#ffea77')
           }
         }
       }
     }
   })
 }
 function ribbon(){
   return stamp('fog',188,38,(r,n)=>{
     for(let x=0;x<188;x+=2){
       const a=Math.sin(x*Math.PI/188),k=2+Math.round(a*(8+3*Math.sin(x*.11)+n(3)));
       const y=17+4*Math.cos(x*.06);
       for(let j=-k;j<=k;j++)r(x,y+j,2,1,'rgba(222,241,255,'+(.48*a*(1-Math.abs(j)/k))+')')
     }
   })
 }
 function draw(c,W,H,run,t){
   const s=(run.season??0)&3,m=(run.weather??0)&3,p=palette[s];
   if(reduced?.matches)t=0;
   const cam=run.cam||0;
   c.save();c.imageSmoothingEnabled=false;
   c.fillStyle=['#ff6c9621','#19bd9116','#ff751133','#7bbcff42'][s];c.fillRect(0,0,W,H);
   if(m){
     c.fillStyle=['','#09255149','#cfdeed14','#accefc21'][m];c.fillRect(0,0,W,H)
   }
   if(m===2||m===3){
     const f=ribbon(),width=Math.min(W*1.25,760);
     c.globalAlpha=m===2?.3:.14;
     for(let j=0;j<3;j++){
       const x=(W-width)/2+W*.35*Math.sin(j*3+t*.14);
       c.drawImage(f,Math.floor(x),Math.floor(H*(.085+j*.146)+Math.sin(j+t*.42+cam*.15)*13),Math.round(width),92)
     }
   }
   const b=frond(s);
   c.globalAlpha=.9;
   for(let d=0;d<2;d++){
     c.save();if(d){c.translate(W,0);c.scale(-1,1)}
     c.drawImage(b,-38,Math.round(H*(d?.24:.1)+6*Math.sin(t*.7+d+cam*.19)),100,148);
     c.restore()
   }
   const count=Math.min(86,Math.round(W*H/12000));
   c.globalAlpha=.84;
   for(let i=0;i<count;i++){
     const drift=Math.sin(t*1.7+i),x=Math.floor(((i*147+t*(10+i%8)+drift*29+W)%(W+22))-11);
     const y=Math.floor((i*227+t*(12+i%17)+cam*(i%5+3))%(H+18))-9;
     c.fillStyle=p[3+i%2];
     if(s===1||s===3){
       c.fillRect(x,y,3,3);
       if(i%4===0&&drift>0){c.fillRect(x-2,y+1,7,1);c.fillRect(x+1,y-2,1,7)}
     }else{
       const side=drift>0?2:-2;
       c.fillRect(x,y,4,4);c.fillRect(x+side,y-2,3,3);
       c.fillStyle=p[2];c.fillRect(x-side,y+3,3,2);
       if(s===2){c.fillRect(x-3,y,9,2);c.fillRect(x,y+4,1,4)}
     }
   }
   if(m===1||m===3){
     const snow=m===3;
     for(let i=0;i<count*(m===3?1.4:3);i++){
       const near=i%3===1;
       const x=Math.round((W*12+i*179+(snow?Math.sin(i+t)*19+t*9:-(t*(near?125:86))%W))%W);
       const y=Math.round((i*127+t*(snow?39+i%26:near?530:360)+cam*6)%(H+22))-12;
       c.fillStyle=near?'#effaffbb':'#c2e3fc79';
       if(snow)c.fillRect(x,y,near?4:2,near?4:2);
       else for(let j=0;j<(near?4:2);j++)c.fillRect(x-j,y+j*4,1,4)
     }
   }
   c.restore()
 }
 return {draw}
})();
