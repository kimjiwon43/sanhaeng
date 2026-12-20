'use strict';
// Timber cross section in logical pixels. The same room is used at both benches.
function drawWorkshop(canvas,stage,expanded){
 const g=canvas.getContext('2d'),start=performance.now();
 const ink='#321f35',wood='#a75333',light='#ffa653',cream='#fff5b5',slate='#344260';
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const tile=(x,y,w,h,c)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c)};
 function beam(x,y,w,h){tile(x,y,w,h,wood);r(x+1,y+1,w-2,1,light);r(x+1,y+1,1,h-2,'#d77a3e');r(x+2,y+2,1,1,cream)}
 function roof(x,y,w){
   for(let j=0;j<4;j++){
     const a=x-j*3,b=w+j*6;
     r(a,y+4*j,b,6,ink);r(a+1,y+4*j,b-2,4,'#28516a');
     for(let i=1;i<b-5;i+=6){r(a+i,y+4*j,5,2,'#459394');r(a+i,y+4*j,2,1,'#9ad5b1')}
   }
   beam(x-6,y+17,w+12,5)
 }
 function lantern(x,y,t){
   r(x,y,1,7,ink);tile(x-4,y+5,9,10,'#ff732d');r(x-2,y+7,5,6,cream);
   const halo=g.createRadialGradient(x,y+10,0,x,y+10,19+Math.sin(t*4)*2);
   halo.addColorStop(0,'#ffda6a99');halo.addColorStop(1,'#ff771100');r(x-21,y-11,42,42,halo)
 }
 function pot(x,y){
   tile(x-4,y-6,9,7,'#dc602c');beam(x-5,y-7,11,4);
   for(let j=-2;j<=2;j++){r(x+j*2-1,y-16+Math.abs(j)*2,4,8-Math.abs(j)*2,'#478541');r(x+j*2-1,y-16+Math.abs(j)*2,3,2,'#b8dc55')}
   r(x-1,y-18,4,4,'#ff7b91');r(x,y-17,2,2,cream)
 }
 const bounds=[[84,156],[80,160],[59,160],[59,160],[27,160],[27,202],[9,231]];
 function paint(time){
   if(!canvas.isConnected)return;
   const t=(time-start)/1000,n=expanded&&t<.22?stage-1:stage,[l,h]=bounds[n];
   g.imageSmoothingEnabled=false;
   const sky=g.createLinearGradient(0,0,0,91);
   sky.addColorStop(0,'#37456f');sky.addColorStop(.65,'#ff9969');sky.addColorStop(1,'#ffe49b');r(0,0,240,116,sky);
   for(let i=1;i<74;i++)r(i*79%240,i*i%46,1,i%7?1:2,cream);
   for(let i=-11;i<=11;i++){const a=Math.round(Math.sqrt(121-i*i));r(193-a,25+i,a*2,1,'#fff1ab')}
   for(let j=0;j<3;j++)for(let x=0;x<240;x+=2){
     const y=49+13*j+Math.sin(x*.051+j)*10+Math.sin(x*.18+j)*3;
     r(x,y,2,112-y|0,['#995774','#594565','#303557'][j])
   }
   for(let i=0;i<17;i++){
     const x=i*15,y=35+i*11%24;
     for(let j=0;j<23;j++){const w=1+(j%8)+(j>>2);r(x-w,y+j*2,w*2,3,'#163949');r(x-w,y+j*2,w,1,'#246051')}
   }
   r(0,90,240,26,'#182739');r(0,90,240,3,'#54904b');
   for(let i=0;i<121;i++)r(i*59%240,89+i*i%24,3,2,['#327157','#7caa55','#22514c'][i%3]);
   if(n){
     for(let y=48;y<93;y+=6){r(l,y,h-l,6,'#592937');r(l,y,h-l,5,'#86402e');r(l,y,h-l,1,'#ad5330')}
     for(let x=l+6;x<h-13;x+=21){tile(x,56,16,19,'#ffd371');r(x+7,56,2,19,wood);r(x,64,16,2,wood);r(x+2,57,4,6,cream)}
     if(n>=3){
       tile(99,18,42,25,wood);tile(104,19,32,16,'#ffcb5c');
       for(let x=109;x<136;x+=6)r(x,18,2,18,ink);
       roof(100,0,40);beam(95,30,50,5)
     }
     roof(l+3,30,h-l-6);
     for(const x of [l,h-5,88,145])beam(x,51,5,43);
     lantern(97,51,t);lantern(139,51,t+.4)
   }
   for(let j=0;j<3;j++)beam(l-6-j*2,92+j*5,h-l+12+j*4,6);
   for(let j=0;j<4;j++)r(l+j*13,100+j%2*5,8,1,'#d6783a');
   beam(117,79,5,14);beam(137,79,5,14);beam(114,76,31,6);
   tile(121,70,12,7,slate);r(120,70,14,2,'#95a6b4');
   if(n>=2){beam(65,72,21,6);beam(68,78,14,15);tile(72,65,8,8,cream);for(let i=0;i<3;i++)r(74+Math.sin(t*4+i)*2,62-((i*4+t*6)%11),2,3,'#fff7c299')}
   if(n>=4){for(let i=0;i<4;i++)beam(33+i%2*14,85-(i>>1)*7,15,8);beam(35,68,22,5);tile(40,59,5,10,'#ffb845');tile(46,63,8,6,'#47ad99')}
   if(n>=5){
     for(let j=0;j<6;j++)for(let i=0;i<3;i++)tile(160+i*11,58+j*6,12,7,j%2?slate:'#5d607a');
     tile(165,70,23,20,ink);for(let i=0;i<9;i++){const a=7+Math.round(5*Math.sin(i*8+t*11));r(168+2*i,89-a,2,a,'#ff5431');r(168+2*i,89-a/2,2,Math.ceil(a/2),'#ffde46')}
     lantern(176,47,t)
   }
   if(n>=6){pot(19,92);pot(205,92);pot(219,92);drawFriend(g,'tit',209,59,18,t,1)}
   TrailSquirrel.draw(g,104,93,26,'idle',t,null);
   g.save();g.translate(114,82);g.rotate(.55+.55*Math.sin(t*5));beam(-2,-13,5,14);tile(-6,-16,13,7,'#90a6ac');g.restore();
   if(Math.sin(t*5)>.8)for(let j=0;j<4;j++)r(125+j*4,68-j*3,2,2,cream);
   if(expanded&&t>.22&&t<1.3)for(let i=0;i<48;i++)r(l+i*37%(h-l),92-(t-.22)*(i*17%85),2,2,i%2?light:cream);
   setTimeout(()=>requestAnimationFrame(paint),80)
 }
 paint(start)
}
