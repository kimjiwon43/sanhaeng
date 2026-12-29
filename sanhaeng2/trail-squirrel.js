'use strict';
// One pixel grid for all parts. Origin at the boots, right-facing.
const TrailSquirrel=(()=>{
 const base={K:'#291827',D:'#64202a',B:'#9b341e',b:'#bf451b',O:'#ed641a',o:'#ff9331',Y:'#ffc95b',C:'#ffe1a1',W:'#fffae1',P:'#ff9778',R:'#ed292e',r:'#ff623d',G:'#1f463b',g:'#39804b',L:'#a8c943',S:'#b2202a',A:'#8fe3ff'};
 const baseTail=[
 '        KKKK K','     KKKWWWWKWKK','   KKWWWWWWWWCooK','  KWWWCWCCCCoooOOK',' KWWCCCCCooooOOOOOK',' KWWCCCoooOOOOOOOOK','KWWCCCooOOOOObbbbOOK','KWCCCooOOObbbbbbbbOK','KCCCooOOObbbBBBBbbOK','KCCCoOOObbBBDDBBBbOK',' KCoOOObbBDDKKDBBbOK',' KCoOObbBDKK KDBBbOK','  KooObBDK   KDBbbOK','   KObbBK    KDBbOOK','    KBBK     KDBbOOK','     KK      KDBbbOK','             KDBbbOOK','              KDBbbOOKK','              KDBBbbOOOK','               KDBBbbbOOK','                KDDDBBBBKK','                  KKKKKK'];
 const baseHead=[
 '   K         K','  KoK       KoK','  KooKK     KooK','  KoPOOK   KoOOK','  KoPPbOKKKOOOOK','  KoPPbooooooooKK','  KOPBOOOOOOOOOooK','   KbOOOOOOOOOOOoK','   KOOOObbOOOOOOooK','  KOOObBOOOOOOCCOoK','  KObBBOOOOOOCCCCOK',' KbbOOOOOOOCCCKKCCKK','KbbOOOCCCCCCCWKKWCKKK',' KbOOCCCCCCCCWKKWWKKK','KbbOCCWWPPPCWWBDWWWWK',' KbCCWWWWWWWWWWWWWWK','  KbCCWWWWWWWWKWWKK','   KBBCCCCWWWWWKK','     KKBBBBBKKK','       KKKKK'];
 const chest=['    KKKKKKK','   KbOOOOOoK','  KbOOOOCWWK','  KbOOOCCWWWK',' KbOOOCCWWWWK',' KbOOOCCWWWWK','KbOOOCCCWWWWK','KbOOOCCWWWWK','KBbbOOCCWWCK',' KBBbbbCCCK','  KKKKKKKK'];
 const bag=['  KKKKKKKK',' KYYCCCCYYK',' KYCbbYbYYK',' KYoYbYooBK','  KKKKKKKK',' KLLggggGK','KLggggggGGK','KgGGGGGGGGK','KGGKYYKggGK','KgLKYbKggGK','KgggGGggGGK','KGgggggGGK',' KGGGGGGK','  KKKKKK'];
 const scarf=['KKKKK','SRRRrKKKKKKKKK',' DSRRRRRRRrrrK','   KSSSRRRRRK','      KKSSRK','        KKK'];
 const cache=new Map();
 const parts=new Map();
 const look=h=>{if(!parts.has(h.id))parts.set(h.id,{colors:{...base,...h.colors},tail:h.tail?h.tail(baseTail):baseTail,head:h.head||baseHead,classic:!h.head});return parts.get(h.id)};
 function frame(p,f,eq,hero){
   const {colors,tail,head,classic}=look(hero);
   const tile=document.createElement('canvas');tile.width=60;tile.height=52;
   const g=tile.getContext('2d');
   function dot(x,y,v,w=1,h=1){if(!colors[v])return;g.fillStyle=colors[v];g.fillRect(30+Math.round(x),46+Math.round(y),w,h)}
   function part(rows,x,y){rows.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(line[i]!==' ')dot(x+i,y+j,line[i])})}
   function paw(x,y,u,v,foot=false){
     const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
     for(const [s,col] of [[2,'K'],[1,'B'],[0,'O']])for(let i=0;i<=n;i++)dot(x+(u-x)*i/n-s,y+(v-y)*i/n-s,col,2*s+1,2*s+1);
     if(foot)part([' KKKKK','KbbbooK','KBBbbbK',' KKKKK'],u-2,v-1);
     else part([' KKK ','KoOoK','KOOOK',' KKK '],u-2,v-2)
   }
   // Every pose is a small table: body offset, head offset, tail angle, face, and where paws and boots go.
   const q=f*Math.PI/6,wave=Math.sin(q),air=Math.sin(f*Math.PI/11),blink=f===10;
   const lift=['jump','glide','leap'].includes(p)?Math.round(air*5):0;
   const m={x:0,y:Math.round(wave*.6),hx:0,hy:0,tail:wave*.11,eye:blink?'blink':'open',mouth:'smile',
     far:[14,-12],near:[6,-10],farFoot:[7,-3],nearFoot:[-2,-3],...({
     walk:()=>({y:-Math.round(Math.abs(wave)*1.6),tail:-.1+Math.sin(q-.8)*.16,far:[12-wave*5,-12],near:[5+wave*6,-10],
       farFoot:[5+wave*6,-3-Math.max(0,Math.cos(q))*4],nearFoot:[1-wave*6,-3-Math.max(0,-Math.cos(q))*4]}),
     look:()=>({hx:f<6?-3:1,hy:f<6?-1:-2,near:[6,-10],far:f<6?[14,-12]:[18,-19],eye:blink||f===3?'blink':'open'}),
     scratch:()=>({hx:-1,hy:1,near:[-1+wave*2,-25+(f%2)*3],eye:'happy',tail:Math.sin(q*2)*.2}),
     stretch:()=>{const u=Math.sin(f*Math.PI/12);return {y:-Math.round(u*2),hy:-Math.round(u*2),far:[12-u*3,-12-u*21],near:[4-u*7,-10-u*20],eye:u>.4?'happy':'open',mouth:u>.6?'open':'smile',tail:-u*.4}},
     eat:()=>({y:3,far:[14,-13-(f%2)],near:[11,-12-(f%2)],farFoot:[12,-2],nearFoot:[5,-2],eye:f%6===5?'happy':'open',mouth:f%2?'open':'smile',tail:.16+wave*.05,nut:true}),
     edge:()=>({x:2,hx:1,tail:-.35+wave*.4,far:[13+Math.cos(q*2)*3,-20+Math.sin(q*2)*7],near:[-6-Math.cos(q*2)*3,-19-Math.sin(q*2)*7],farFoot:[8,-3],nearFoot:[-3,-3-(f%4===0?2:0)],eye:'wide',mouth:'open'}),
     slip:()=>({x:-2,y:2,hx:-1,tail:-.55+wave*.12,far:[15,-19+wave*4],near:[-8,-17-wave*4],farFoot:[11,-2],nearFoot:[-6,-2],eye:'grit',mouth:'grit',sweat:true}),
     scared:()=>({y:3,hy:1,hx:f%2?0:1,tail:.3,far:[13,-28],near:[-1,-27],eye:'wide',mouth:'open',sweat:true}),
     proud:()=>({y:-Math.round(Math.abs(wave)*2),far:[14,-28-Math.round(Math.abs(wave)*3)],near:[5,-9],eye:'happy',mouth:'open',tail:wave*.2,blush:true}),
     sad:()=>({y:3,hy:2,far:[10,-7],near:[5,-7],tail:.42,eye:'worry',mouth:'sad',sweat:f>5}),
     aim:()=>({x:2,y:5,tail:-.18+wave*.11,far:[16,-7],near:[9,-5],farFoot:[7,-3],eye:'focus'}),
     land:()=>{const u=Math.round(6*(1-f/11)**2);return {x:2,y:u,far:[16,-12+u],near:[9,-10+u],eye:f<5?'blink':'open',tail:-.18-u*.03}},
     hurt:()=>({x:-2,y:3,far:[12+wave*3,-22],near:[-6,-20+wave*3],eye:'dizzy',mouth:'open',tail:.3}),
     jump:()=>({x:1,y:0,tail:-.34+wave*.11,far:[15,-18+f*.65],near:[-5,-9-lift],farFoot:[7+lift,-3-lift],nearFoot:[-3-lift,-3-lift*.3],mouth:'open',eye:'open'}),
     leap:()=>({x:2,y:0,tail:-.62,far:[20,-20+f*.4],near:[15,-15+f*.4],farFoot:[-3-lift,-4-lift*.5],nearFoot:[-8-lift,-3-lift*.3],eye:'focus',mouth:'open'}),
     tuck:()=>({x:0,y:3,hy:2,hx:-1,tail:.55,far:[10,-7],near:[6,-6],farFoot:[8,-6],nearFoot:[3,-6],eye:'happy'}),
     glide:()=>({x:1,y:0,tail:-.82+wave*.11,far:[15,-15],near:[-10,-15],farFoot:[7+lift,-3-lift],nearFoot:[-3-lift,-3-lift*.3],eye:'happy',mouth:'open'}),
     run:()=>({y:0,tail:-.22+wave*.11,far:[17,-35+wave*4],near:[-3,-30-wave*4],farFoot:[7,-3+wave*3],nearFoot:[-4,-5-wave*3],eye:'focus'}),
     cheer:()=>({y:-Math.round(Math.abs(wave)*5),far:[15,-24],near:[-7,-19],eye:'happy',mouth:'open',blush:true}),
     }[p]?.()||{})};
   const {x,y}=m,co=Math.cos(m.tail),si=Math.sin(m.tail),hy=y+m.hy,hx=x+m.hx;
   // Inverse sample the tail on an integer grid to keep a crisp outline.
   for(let v=-38;v<=3;v++)for(let u=-30;u<=6;u++){
     const tx=Math.round((u+2)*co+(v+6)*si+24);
     const ty=Math.round((v+6)*co-(u+2)*si+19-y*.4);
     const tone=tail[ty]?.[tx];if(tone)dot(u,v,tone)
   }
   const at=['aim','land','jump','glide','run'].includes(p)?0:y;
   paw(4,-8+y,...m.farFoot,true);
   paw(6,-13+y,m.far[0],m.far[1]+at);
   part(chest,-4,-15+y);part(bag,-12,-19+y);
   if(eq?.length)Outfit.layer(g,eq,x,y,1);
   paw(-1,-7+y,...m.nearFoot,true);
   part(scarf,-3+x,-17+y);
   part(head,hx-4,-33+hy);
   if(classic)dot(hx+1,hy-28,'P');
   features(hx,hy,m,classic);
   paw(x+1,-13+y,m.near[0],m.near[1]+at);
   if(m.nut){const u=hx+14,v=-20+y-f%2;dot(u,v,'K',7,8);dot(u+1,v+1,'D',5,2);dot(u+1,v+3,'o',5,3);dot(u+2,v+6,'o',3,1);dot(u+2,v+3,'Y',1,2)}
   if(eq?.length){Outfit.layer(g,eq,hx,hy,0);Outfit.layer(g,eq,x,y,2)}
   if(m.sweat){const v=-32+hy+f%6;dot(hx-7,v,'K',4,5);dot(hx-6,v+1,'A',2,3);dot(hx-6,v+1,'W')}
   // Eyes are two pixels wide and three high on every head.
   function features(x,y,{eye,mouth,blush},classic){
     const e=x+(classic?10:9),v=y-22,skin=()=>dot(e,v,'C',2,3);
     if(eye==='open')dot(e,v,'W');
     else if(eye==='blink'){skin();dot(e-1,v+1,'K',4)}
     else if(eye==='happy'){skin();dot(e-1,v+1,'K');dot(e,v,'K',2);dot(e+2,v+1,'K')}
     else if(eye==='wide'){skin();dot(e-1,v-1,'W',4,4);dot(e,v,'K',2,2);dot(e-1,v-2,'K',4)}
     else if(eye==='focus'){dot(e,v,'W');dot(e-2,v-2,'K',2);dot(e,v-1,'K',2)}
     else if(eye==='worry'){dot(e,v+1,'W');dot(e+1,v-3,'K',2);dot(e-1,v-2,'K',2)}
     else if(eye==='grit'){skin();dot(e-1,v,'K');dot(e,v+1,'K',2);dot(e-1,v+2,'K')}
     else if(eye==='dizzy'){skin();dot(e-1,v-1,'K');dot(e+2,v-1,'K');dot(e,v,'K',2);dot(e,v+1,'K',2);dot(e-1,v+2,'K');dot(e+2,v+2,'K')}
     const n=e+3,w=y-18;
     if(mouth==='open'){dot(n-1,w,'K',4,3);dot(n,w+1,'R',2)}
     else if(mouth==='grit'){dot(n-1,w,'K',4,3);dot(n,w+1,'W',2)}
     else if(mouth==='sad'){dot(n,w,'K',2);dot(n-1,w+1,'K')}
     else if(classic){dot(n,w,'K',2);dot(n+2,w-1,'K')}
     if(blush)dot(e-3,v+4,'P',3,2)
   }
   return tile;
 }
 function draw(c,x,y,h,key,t,eq,o={}){
   const f=['glide','jump','land','leap','tuck'].includes(key)?Math.round(Math.max(0,Math.min(1,o.phase??.5))*11):Math.floor(t*({idle:4,look:2.4,eat:6,stretch:5,sad:5,proud:14,walk:15}[key]||11))%12;
   const hero=o.hero||Heroes.current();eq=[...(eq||[]),...Heroes.wear(hero)];
   const id=hero.id+key+f+':'+eq.join(',');
   if(!cache.has(id)){
     if(cache.size>=480)cache.delete(cache.keys().next().value);
     cache.set(id,frame(key,f,eq,hero))
   }
   c.save();c.translate(x,y);if(o.spin){c.translate(0,-h*.5);c.rotate(o.spin);c.translate(0,h*.5)}c.rotate(o.rot||0);c.scale(h/33*(o.sx||1),h/33*(o.sy||1));c.imageSmoothingEnabled=false;c.drawImage(cache.get(id),-30,-46);c.restore();return true
 }
 // What the hiker does when nobody is steering: a few seconds of rest between small habits.
 const habits=['look','scratch','eat','stretch','look','eat'],spells={look:2.5,scratch:1.6,eat:2.6,stretch:2.4};
 function habit(t,seed=0){
   const n=Math.floor(t/4.2),k=habits[(n+seed)%habits.length],u=t-n*4.2;
   return u>1.4&&u<1.4+spells[k]?k:'idle'
 }
 return {draw,habit,ready:()=>true};
})();
