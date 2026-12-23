'use strict';
// Sprites are painted once at two logical units per pixel.
const RidgeArt=(()=>{
 const sheets=new Map(),dark='#24213a';
 function sprite(id,w,h,x,y,s,paint){
   let a=sheets.get(id);
   if(!a){
     a=document.createElement('canvas');a.width=w;a.height=h;
     const g=a.getContext('2d');
     let seed=127;for(const v of id)seed=(seed*31+v.charCodeAt(0))>>>0;
     const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n;
     const r=(u,v,b,d,p)=>{g.fillStyle=p;g.fillRect(Math.round(u),Math.round(v),Math.round(b),Math.round(d))};
     paint(r,rand);sheets.set(id,a);
   }
   c.drawImage(a,Math.round(x),Math.round(y),Math.round(w*s),Math.round(h*s))
 }
 function pine(x,y,s){
   const unit=2*s;
   sprite('pine',54,58,x-27*unit,y-58*unit,unit,(r,n)=>{
     for(let i=0;i<54;i++){
       const u=25+Math.round(Math.sin(i*.135)*2);
       r(u,57-i,5,1,dark);r(u+1,57-i,2,1,i%7?'#a35337':'#673237');
     }
     for(let j=0;j<5;j++){
       const v=47-j*9,u=26+Math.round(Math.cos(j*3)*2);
       for(let d=-21+j*4;d<=21-j*4;d++){
         const y=v-10+Math.floor(Math.abs(d)*.44)+n(3);
         const h=5+n(4);
         r(u+d,y,1,h+2,'#09333c');r(u+d,y,1,h-1,'#0c574a');
         r(u+d,y,1,2+n(3),d>0?'#208357':'#379c52');
         if(n(3))r(u+d,y,1,1+n(2),d>0?'#56af46':'#98c744');
       }
     }
   });
 }
 function rock(x,y,w,i,b={}){
   const tall=i===0,m=Math.round(w/2),h=tall?280:35;
   const p=b.tones||(b.crack?['#ffe08c','#ff7340','#c83835','#80253b']:b.moving?['#e6ffff','#54ebdb','#158293','#19536b']:b.moss?['#dcffb4','#76d07e','#328d64','#205452']:b.heath?['#ffe1e9','#fa75b9','#bc3f85','#534069']:b.basalt?['#ffe36b','#bdc33b','#448b64','#254747']:b.snow?['#ffffff','#c5edff','#79accd','#43557d']:b.maple?['#fff5a0','#ffac39','#c35425','#943239']:['#ffff9e','#c3df48','#64a638','#306544']);
   const zone=b.zone||(typeof run!=='undefined'&&run?.wol?'moon':b.basalt||b.heath?'lava':b.moss?'forest':b.snow?'ice':b.maple?'amber':'granite');
   const stone={
     moon:['#373054','#56517d','#8888b2','#c3c6ea','#f3deff'],
     lava:['#292941','#414057','#625e71','#98867f','#d3b197'],
     forest:['#21394b','#355461','#55766e','#89a386','#c9da93'],
     ice:['#303658','#475782','#718eb4','#a1cce4','#ebffff'],
     amber:['#432d49','#644357','#996456','#d69468','#ffce85'],
     granite:['#373249','#574d67','#84778a','#b8a39b','#ecd2ac']
   }[zone];
   sprite('rock'+zone+m+p[1]+i%5+h,m+4,h+12,x-m-4,y-24,2,(r,n)=>{
     const base=12;
     // Blocky granite facets under a stepped, undercut rim.
     for(let v=0;v<m;){
       const len=Math.min(m-v,zone==='lava'?5+n(5):8+n(10));
       const deep=tall?h:Math.min(22+n(12),14+Math.min(v+len,m-v));
       const tilt=n(2)?1:-1,cut=4+n(5),lit=n(3)>0;
       for(let j=0;j<len;j++){
         const u=v+j+2,k=deep-Math.max(0,3-j,j-len+4);
         r(u,base,1,k,dark);
         if(j===0||j===len-1)continue;
         const edge=tilt>0?j:len-j,lip=Math.min(k-3,cut+Math.floor(edge*.65));
         r(u,base,1,k-2,stone[0]);
         r(u,base,1,Math.min(k-3,20+Math.floor(edge*.4)),stone[1]);
         r(u,base,1,Math.min(k-4,lip+5),stone[2]);
         if(lit&&j<len*.68)r(u,base,1,lip,stone[3]);
         if(j===1&&lit)r(u,base+7,1,Math.max(1,lip-6),stone[4]);
         if(zone==='lava'&&n(3)===0)r(u,base+8+n(3),1,3+n(5),stone[1]);
         else if(j>2&&n(4)===0)r(u,base+lip+1,1,1,stone[3]);
         if(tall)r(u,base+29+n(14),1,h,stone[0]);
       }
       if(len>=8&&!b.crack&&!b.moving){
         const u=v+5;
         if((zone==='moon'||zone==='ice')&&n(3)){
           for(let d=0;d<6;d++){
             r(u,base+7+d,d<4?3:2,1,stone[2]);
             r(u+1,base+7+d,1,1,d<3?stone[4]:stone[3]);
           }
           r(u+1,base+13,1,1,stone[4]);
         }else if(zone==='forest'||n(4)===0){
           r(u,base+7,4,2,p[3]);r(u+1,base+8,2,3,p[2]);r(u,base+9,1,1,p[1]);
         }
       }
       v+=len;
     }
     for(let j=0;j<m;j++){
       const x=j+2,h=4+n(3),f=n(8);
       r(x,base-1,1,h+3,dark);r(x,base,1,h+2,p[3]);r(x,base,1,h,p[2]);
       r(x,base-1,1,3+n(2),p[1]);r(x,base-1,1,1+n(2),p[0]);
       if(!f)r(x,base-3,1,2,p[1]);
       if(f===2&&!b.crack){r(x,base+h,1,5+n(6),p[3]);r(x-1,base+h+4,2,2,p[2])}
       if(f===4&&!b.crack&&!b.moving&&j>2&&j<m-3&&Math.abs(j-m/2)>14){
         r(x,base-5,1,4,p[2]);r(x-1,base-4,1,2,p[1]);r(x+1,base-3,1,2,p[1]);r(x,base-5,1,1,p[0]);
       }
       if(f===5&&!b.crack&&Math.abs(j-m/2)>14&&j%2&&!b.moving){
         r(x,base-6,1,5,p[3]);r(x-1,base-8,3,3,'#ff83a7');r(x,base-7,1,1,'#ffff94')
       }
     }
     if(b.crack)for(let v=0;v<13;v++)r(m*.34+Math.floor(v/3)%2*2,base+v,2,1,dark);
     if(b.moving)for(const side of [-1,1])for(let k=0;k<5;k++)r(m/2+side*(8-Math.abs(k-2))+1,base+8+k,2,1,p[0])
   })
 }
 function cabin(x,y){
   const level=save.hut;
   sprite('camp'+level,76,80,x-76,y-160,2,(r,n)=>{
     if(!level){
       r(32,33,2,20,dark);r(34,34,12,6,'#ec4531');r(34,34,12,1,'#ffaf58');
       for(let j=0;j<35;j++){
         const u=33-Math.floor(j*.84),v=45+j;
         r(u,v,20+j*1.6,1,dark);r(u+2,v,16+j*1.6,1,'#d85421');
         r(u+2,v,j*1.6,1,'#ffb82e');r(u+2,v,2,1,'#fff1a8');
         r(33-j*.47,v,j*.89,1,'#743127');r(33-j*.36,v,j*.66,1,dark);
         r(34+j*.8,v,2,1,'#ffdf71');
       }
       r(8,77,64,2,'#693038');r(17,70,3,8,'#56283a');r(15,67,7,7,dark);
       r(16,68,5,4,'#ff9232');r(17,68,3,3,'#fff9a2');
     }else{
       r(49,23,8,30,dark);r(50,24,5,25,'#9b4730');r(48,22,10,3,dark);
       r(10,49,56,31,dark);
       for(let j=0;j<7;j++){r(12,50+j*4,52,3,'#a9562d');r(12,50+j*4,52,1,'#ec9a45')}
       for(let j=0;j<27;j++){
         r(30-j,27+j,16+j*2,4,dark);
         r(31-j,27+j,14+j*2,2,j%3?'#b72d28':'#ff7232');
         r(31-j,27+j,3,2,'#ffd550')
       }
       r(31,60,14,20,dark);r(33,62,10,17,'#713132');r(40,71,2,2,'#ffde64');
       for(const u of [16,49]){
         r(u,61,11,12,dark);r(u+1,62,9,9,'#ffde58');r(u+5,62,1,9,dark);r(u+1,66,9,1,dark);
       }
       if(level>=2)for(let j=0;j<10;j++)r(13+j*5,53,5,5,j%2?'#ec4436':'#fff4c9');
       if(level>=3){r(37,5,2,23,dark);r(39,5,15,10,'#ffbb23');r(42,8,5,4,'#fffaba')}
     }
   });
   if(level)for(let i=0;i<4;i++){
     const t=(now*.48+i*.25)%1;
     box(x+24+Math.sin(now+i)*6,y-125-t*55,9+t*7,7+t*6,'rgba(255,245,214,'+(.68*(1-t))+')')
   }
 }
 function flanks(a){
   for(const d of [-1,1]){
     const edge=W/2,sw=Math.min(260,Math.max(30,edge-219)),y=H*(d<0?.75:.56)+Math.sin(a.cam*.23+d)*82;
     const x=d*(edge-sw*.52);
     c.save();c.translate(x,y);c.scale(-d,1);
     if(sw>80)pine(0,0,1.2+sw*.003);
     c.scale(sw/200,1);
     rock(0,0,200,0,{moss:a.jiri,basalt:a.halla,maple:a.seorak,snow:a.seorak&&a.i>=24});c.restore();
   }
 }
 return {rock,pine,cabin,flanks}
})();
const rock=RidgeArt.rock;
const pine=RidgeArt.pine;
const cabin=RidgeArt.cabin;
function drawFlanks(a){RidgeArt.flanks(a)}
