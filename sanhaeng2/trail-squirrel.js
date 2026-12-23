'use strict';
// One pixel grid for all parts. Origin at the boots, right-facing.
const TrailSquirrel=(()=>{
 const base={K:'#291827',D:'#64202a',B:'#9b341e',b:'#bf451b',O:'#ed641a',o:'#ff9331',Y:'#ffc95b',C:'#ffe1a1',W:'#fffae1',P:'#ff9778',R:'#ed292e',r:'#ff623d',G:'#1f463b',g:'#39804b',L:'#a8c943',S:'#b2202a'};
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
   const glide=p==='glide',jump=glide||p==='jump',hang=p==='run',yay=p==='cheer',hit=p==='hurt',wave=Math.sin(f*Math.PI/6),air=Math.sin(f*Math.PI/11);
   const bend=p==='aim'?5:p==='land'?Math.round(6*(1-f/11)**2):hit?3:0;
   const y=bend+(yay?-Math.round(Math.abs(wave)*5):jump||hang?0:Math.round(wave*.6));
   const x=bend?2:jump?1:hit?-2:0;
   // Inverse sample the tail on an integer grid to keep a crisp outline.
   const theta=wave*.11+(glide?-.82:jump?-.34:hang?-.22:bend?-.18:0);
   const co=Math.cos(theta),si=Math.sin(theta);
   for(let v=-38;v<=3;v++)for(let u=-30;u<=6;u++){
     const tx=Math.round((u+2)*co+(v+6)*si+24);
     const ty=Math.round((v+6)*co-(u+2)*si+19-y*.4);
     const tone=tail[ty]?.[tx];if(tone)dot(u,v,tone)
   }
   const lift=jump?Math.round(air*5):0;
   paw(4,-8+y,7+lift,hang?-3+wave*3:jump?-3-lift:-3+Math.min(0,y),true);
   paw(6,-13+y,hang?17:yay?15:14+x,hang?-35+wave*4:yay?-24+y:glide?-15:jump?-18+f*.65:-12+y);
   part(chest,-4,-15+y);part(bag,-12,-19+y);
   if(eq?.length)Outfit.layer(g,eq,x,y,1);
   paw(-1,-7+y,jump?-3-lift:hang?-4:-2,hang?-5-wave*3:jump?-3-lift*.3:-3+Math.min(0,y),true);
   part(scarf,-3+x,-17+y);
   part(head,x-4,-33+y);
   if(classic)dot(x+1,y-28,'P');
   if(hit||yay||p==='idle'&&f===10){if(classic)dot(x+10,-22+y,'C',2,4);else dot(x+9,-22+y,'C',2,3);dot(x+9,-21+y,'K',4,1);if(yay)dot(x+10,-22+y,'K',2,1)}
   else dot(x+10,-22+y,'W');
   if(classic){dot(x+13,-18+y,'K',2);dot(x+15,-19+y,'K')}
   paw(x+1,-13+y,hang?-3:yay?-7:glide?-10:jump?-5:x+6,hang?-30-wave*4:yay?-19+y:glide?-15:jump?-9-lift:-10+y);
   if(eq?.length){Outfit.layer(g,eq,x,y,0);Outfit.layer(g,eq,x,y,2)}
   return tile;
 }
 function draw(c,x,y,h,key,t,eq,o={}){
   const f=(key==='glide'||key==='jump'||key==='land')?Math.round(Math.max(0,Math.min(1,o.phase??.5))*11):Math.floor(t*(key==='idle'?4:11))%12;
   const hero=o.hero||Heroes.current(),id=hero.id+key+f+':'+(eq||[]).join(',');
   if(!cache.has(id)){
     if(cache.size>=220)cache.delete(cache.keys().next().value);
     cache.set(id,frame(key,f,eq,hero))
   }
   c.save();c.translate(x,y);c.rotate(o.rot||0);c.scale(h/33*(o.sx||1),h/33*(o.sy||1));c.imageSmoothingEnabled=false;c.drawImage(cache.get(id),-30,-46);c.restore();return true
 }
 return {draw,ready:()=>true};
})();
