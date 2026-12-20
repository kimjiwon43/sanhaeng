'use strict';
// Ulsanbawi panorama. Fixed-resolution seasonal plates share a seed for the thaw line.
const drawSeorak=(()=>{
 const w=1024,h=400,plates=[];
 function paint(snow){
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const p=tile.getContext('2d');let state=1735;
   const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
   const rect=(x,y,a,b,col)=>{p.fillStyle=col;p.fillRect(Math.floor(x),Math.floor(y),a,b)};
   const sky=p.createLinearGradient(0,0,0,220);
   (snow?['#214c88','#619fdb','#addef8','#ffddb4']:['#69488b','#ed8b72','#ffd789','#ffefcb']).forEach((c,i)=>sky.addColorStop(i/3,c));
   rect(0,0,w,h,sky);
   for(let j=58;j>0;j-=4){
     p.globalAlpha=.08; p.fillStyle='#ffe8b0';p.beginPath();p.arc(556,79,j,0,7);p.fill()
   }
   p.globalAlpha=1;
   for(let j=-14;j<=14;j++){let r=Math.floor(Math.sqrt(210-j*j));rect(556-r,79+j,2*r,1,'#fffbdc')}
   for(let i=0;i<90;i++){
     const x=rand()*w,y=26+rand()*104;
     p.globalAlpha=rand()*.4;
     for(let j=0;j<10;j++)rect(x+rand()*46,y+rand()*6,5+Math.floor(rand()*34),1+Math.floor(rand()*3),'#fff4dc')
   }
   p.globalAlpha=1;
   for(let a=0;a<3;a++){
     let z=0;
     for(let x=0;x<w;x++){
       z=.91*z+rand()*5-2.5;
       const y=134+21*a+Math.sin(x*.043+a*23)*12+Math.cos(x*.109+a*17)*7+z;
       rect(x,y,1,250,(snow?['#8daed3','#698fbc','#4e739e']:['#d68f86','#a67387','#725d83'])[a])
     }
   }
   const rock=snow?['#243661','#404f80','#5574a1','#7d9fc7','#abcbe6','#d8edff','#fff6ed']:['#483658','#644664','#845875','#aa7477','#d5977b','#f5c395','#fff1bf'];
   function tower(cx,top,r){
     for(let i=-r;i<=r;i++){
       const u=i/r,edge=top+(1-Math.sqrt(1-u*u))*r*1.45+Math.sin(i*.44)*1.8+rand()*2;
       for(let y=Math.floor(edge);y<243;y+=2){
         const d=y-edge,s=i+.08*d+Math.sin(y*.086)*1.2;
         const grain=.55*Math.sin(s*1.1)+.35*Math.sin(s*2.2)+.52*Math.sin(s*.39);
         let l=3.8+u*1.86+grain+rand()-.022*d;
         if(d<3||(snow&&d<11+grain*5))l=6;
         if(d>10&&Math.sin(y*.34+i*.065)>.977)l-=.95;
         rect(cx+i,y,1,2,rock[Math.max(0,Math.min(6,Math.floor(l)))])
       }
     }
   }
   for(let i=0;i<30;i++)tower(i*35,108+Math.floor(rand()*40),25);
   for(const peak of [[442,109,27],[470,87,21],[496,94,22],[516,117,14],[574,100,25],[548,113,17],[463,138,23],[537,147,21]])tower(...peak);
   const palettes=snow?[['#213560','#355884','#5380a6','#9dbedc','#e5f6ff'],['#172946','#27446d','#416389','#739bc4','#ccdfed']]:[['#652d50','#9d3747','#cb4637','#f97936','#ffbc56'],['#452a49','#7c2f48','#b83839','#eb5c2f','#ff9942']];
   function tree(x,y,r,pal){
     for(let j=-r;j<=r;j++){
       const b=Math.floor(Math.sqrt(r*r-j*j));
       for(let i=-b;i<=b;i+=2){
         const t=rand();
         if(t<.09)continue;
         const lit=1.9+(i-j*1.5)/r+Math.sin(i*.96+j*.7)*.5+t;
         rect(x+i,y+j,2,1,pal[Math.max(0,Math.min(4,Math.floor(lit)))])
       }
     }
   }
   for(let n=0;n<4;n++){
     const line=x=>177+n*45+Math.sin(x*.027+n*4)*17+Math.sin(x*.072)*6;
     for(let x=0;x<w;x+=2)rect(x,line(x),2,230,palettes[n%2][0]);
     for(let j=0;j<420;j++){
       let x=rand()*w;
       tree(x,line(x)+rand()*39,3+Math.floor(rand()*(4+n*2)),palettes[n%2])
     }
     for(let j=0;j<60;j++){
       const x=rand()*w,y=line(x)+rand()*19,a=9+rand()*15;
       for(let i=0;i<a;i++){
         const b=Math.floor(i*.28+i%5*.49);rect(x-b,y+i-a,b*2+1,1,'#20324a');
         rect(x,y+i-a,b+1,1,snow&&i%5<2?'#a3ccea':'#355061')
       }
     }
   }
   return tile
 }
 return function drawSeorak(c,W,H,k,t){
   const cold=Math.max(0,Math.min(1,(k-16)/16));
   const scale=Math.max(H/356,W/w),width=Math.ceil(w*scale),height=Math.ceil(h*scale);
   const x=Math.round((W-width)/2),y=Math.round((k-42)*scale);
   c.save();c.imageSmoothingEnabled=false;
   if(cold<1)c.drawImage(plates[0]??=paint(false),x,y,width,height);
   if(cold>0){c.globalAlpha=cold;c.drawImage(plates[1]??=paint(true),x,y,width,height)}
   c.globalAlpha=1;
   const shade=c.createLinearGradient(0,0,0,H);
   shade.addColorStop(0,'#15254342');shade.addColorStop(.36,'#17223a28');shade.addColorStop(1,'#0d1834c8');
   c.fillStyle=shade;c.fillRect(0,0,W,H);
   for(let j=0;j<55;j++){
     const u=(j*173+t*14+24*Math.sin(j+1.5*t)+W)%W,v=(j*79+t*(15+j%23)+k*7)%H;
     const ice=j%11<cold*11;
     c.fillStyle=ice?'#eefaffb5':'#ffab39b5';c.fillRect(Math.floor(u),Math.floor(v),ice?3:6,3);
     if(!ice){c.fillStyle='#e25535bb';c.fillRect(Math.floor(u+2),Math.floor(v-2),3,7)}
   }
   c.restore()
 }
})();
