// Cover pictures and icon: the squirrel leaping a gap for the golden acorn. node store/cover.cjs <output folder>
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
(async()=>{
const out=path.resolve(process.argv[2]||'store/drafts');fs.mkdirSync(out,{recursive:true});
const srv=await require('../qa/serve.cjs')(),b=await chromium.launch({channel:'chrome'}),p=await b.newPage();
await p.goto(srv.url+'?qa');await p.waitForTimeout(500);
const art=await p.evaluate(async()=>{
 await document.fonts.load('40px g','산행 2');
 const img=new Image();img.src='ridges.png';await img.decode();
 const rnd=s=>{const v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 function acorn(g,x,y,u,rot){
  const rows=['      KK    ','     KDK    ','   KKKKKKK  ','  KDBDBDBDK ',' KBDBDBDBDBK',' KKKKKKKKKKK',' KWYYYYYOOOK',' KWWYYYYOOOK',' KWYYYYYOOOK','  KYYYYOOOK ','  KYYYYOOOK ','   KYYOOOK  ','    KKOKK   ','      K     '],
   col={K:'#4a1f12',D:'#7a3a17',B:'#a95a1e',W:'#fffbd0',Y:'#ffd93b',O:'#ff9d1e'};
  g.save();g.translate(x,y);g.rotate(rot);rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(col[v]){g.fillStyle=col[v];g.fillRect((i-6)*u,(j-7)*u,u+.5,u+.5)}}));g.restore()
 }
 // A cliff with a grassy top; dir is the side that faces the gap.
 function cliff(g,edge,top,W,H,u,dir){
  const n=Math.ceil((dir>0?edge:W-edge)/u)+2,m=Math.ceil((H-top)/u);
  for(let j=0;j<m;j++){
   const cut=Math.round((rnd((j>>2)+dir*9)*3+j*.12)*(j>2?1:0));
   for(let i=cut;i<n;i++){
    const k=rnd((i>>2)*3.7+(j>>1)*11.3),vein=rnd((i>>1)*5.1+dir)>.83,lit=i-cut<2;
    let f=j<2?'#c8f56a':j<4+(rnd(i)*3|0)?'#4fb548':lit?'#f0b27a':vein?'#3a2748':k>.72?'#7d5a78':k>.35?'#664868':'#523a5a';
    if(j===4&&f[1]!=='4')f='#2c5a3c';
    g.fillStyle=f;g.fillRect(dir>0?edge-(i+1)*u:edge+i*u,top+j*u,u+.5,u+.5)
   }
  }
 }
 function scene(W,H,o){
  const v=document.createElement('canvas');v.width=W;v.height=H;const g=v.getContext('2d');g.imageSmoothingEnabled=false;
  // Background: one season of the game's own painting, cropped around the snowy peaks.
  const [sx,sy]={summer:[830,0],fall:[0,474],winter:[830,474]}[o.season],sw=o.crop||760,sh=Math.min(470,sw*H/W),w2=sh*W/H;
  g.drawImage(img,sx+Math.max(0,(o.cx??.5)*(828-w2)),sy+(470-sh)*(o.cy??.2),w2,sh,0,0,W,H);
  let q=g.createLinearGradient(0,0,0,H);o.sky.forEach((c,i)=>q.addColorStop(i/(o.sky.length-1),c));g.fillStyle=q;g.fillRect(0,0,W,H);
  // Sunburst behind the hero.
  const X=o.x*W,Y=o.y*H,R=Math.hypot(W,H);
  g.save();g.translate(X,Y);for(let i=0;i<18;i++){g.rotate(Math.PI/9);const s=g.createLinearGradient(0,0,R*.75,0);s.addColorStop(0,'#fff6b8b0');s.addColorStop(1,'#ffe07a00');g.fillStyle=s;g.beginPath();g.moveTo(0,0);g.lineTo(R,-R*.075);g.lineTo(R,R*.075);g.fill()}g.restore();
  q=g.createRadialGradient(X,Y,0,X,Y,o.h*1.25);q.addColorStop(0,'#fffbdc');q.addColorStop(.35,'#fff0a0c0');q.addColorStop(1,'#ffd76a00');g.fillStyle=q;g.fillRect(0,0,W,H);
  const u=o.u;
  q=g.createLinearGradient(0,H*.6,0,H);q.addColorStop(0,'#1b154000');q.addColorStop(1,'#1b1540d0');g.fillStyle=q;g.fillRect(0,0,W,H);
  if(!o.icon){cliff(g,o.left*W,o.lt*H,W,H,u,1);cliff(g,o.right*W,o.rt*H,W,H,u,-1);
  // The ledge breaks up where the boots pushed off.
  for(let i=0;i<13;i++){const s=u*(1+(rnd(i+4)*3|0)),x=o.left*W+rnd(i*3)*W*.12-u*2,y=o.lt*H+rnd(i*7+1)*(H*(1-o.lt))*.8+u*3;g.fillStyle='#2b1b38';g.fillRect(x-u/2,y-u/2,s+u,s+u);g.fillStyle=i%3?'#7d5a78':'#c98f72';g.fillRect(x,y,s,s)}}
  // Speed streaks along the flight.
  g.save();g.translate(X,Y);g.rotate(o.rot);for(let i=0;i<9;i++){const y=(rnd(i+20)-.5)*o.h*1.05,l=o.h*(.5+rnd(i+31)*.7),x=-o.h*(.72+rnd(i+9)*.35);const s=g.createLinearGradient(x-l,0,x,0);s.addColorStop(0,'#ffffff00');s.addColorStop(1,'#ffffffe6');g.fillStyle=s;g.fillRect(x-l,Math.round(y/u)*u,l,u)}g.restore();
  // Acorn, glow and sparkles.
  const ax=o.ax*W,ay=o.ay*H,a=o.au;q=g.createRadialGradient(ax,ay,0,ax,ay,a*17);q.addColorStop(0,'#fffde0');q.addColorStop(.4,'#ffe45cb0');q.addColorStop(1,'#ffc52e00');g.fillStyle=q;g.fillRect(ax-a*17,ay-a*17,a*34,a*34);
  acorn(g,ax,ay,a,.3);
  [[-10,-6,2],[9,-8,3],[10,6,2],[-7,9,2],[1,-13,2]].forEach(([i,j,n])=>{g.fillStyle='#fff';g.fillRect(ax+i*a-n*a*.8,ay+j*a-a*.3,n*a*1.6,a*.6);g.fillRect(ax+i*a-a*.3,ay+j*a-n*a*.8,a*.6,n*a*1.6)});
  // Hero: a pale rim first so the orange never melts into the light.
  const hero=(c,x,y)=>TrailSquirrel.draw(c,x,y,o.h,o.pose||'leap',0,[],{hero:Heroes.list?.[0],rot:o.rot,phase:.45});
  const t=document.createElement('canvas');t.width=W;t.height=H;const d=t.getContext('2d'),hx=X-o.h*.02,hy=Y+o.h*.5;hero(d,hx,hy);d.globalCompositeOperation='source-in';d.fillStyle='#fffbe6';d.fillRect(0,0,W,H);
  const e=o.h/33;for(let i=0;i<16;i++)g.drawImage(t,Math.cos(i*Math.PI/8)*e*1.1,Math.sin(i*Math.PI/8)*e*1.1);
  hero(g,hx,hy);
  if(o.title){
   const s=o.title,x=o.tx*W,y=o.ty*H,put=(txt,yy,size,f,lw)=>{g.font=size+'px g';g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';if(lw){g.strokeStyle='#35142a';g.lineWidth=lw;g.strokeText(txt,x,yy)}g.fillStyle=f;g.fillText(txt,x,yy)};
   put('산행 2',y+s*.13,s,'#5a2030',s*.24);put('산행 2',y+s*.07,s,'#a8431f',s*.13);q=g.createLinearGradient(0,y-s*.85,0,y);q.addColorStop(0,'#ffffe6');q.addColorStop(.5,'#ffe04f');q.addColorStop(1,'#ff7d1f');put('산행 2',y,s,q,s*.07);
   const z=Math.round(s*.21),wd=z*9.6;g.fillStyle='#35142a';g.fillRect(x-wd/2,y+s*.3,wd,z*1.7);g.fillStyle='#ffd34a';g.fillRect(x-wd/2,y+s*.3,wd,3);g.fillRect(x-wd/2,y+s*.3+z*1.7-3,wd,3);put('다람쥐의 작은 모험',y+s*.3+z*1.2,z,'#fff7dc')
  }
  return v.toDataURL().split(',')[1]
 }
 const A={season:'winter',sky:['#0a3f9c66','#3d8fe000','#ffb45a55'],cy:.25,cx:.75},B={season:'fall',sky:['#3b1a7acc','#d8487a99','#ff9a3c66'],cy:.2,cx:.9};
 const wide={x:.60,y:.47,h:270,rot:-.2,u:6,left:.27,lt:.76,right:.87,rt:.62,ax:.885,ay:.24,au:6.5,title:118,tx:.215,ty:.36};
 // Icon: a close portrait that still reads at 48 px. The body runs off the bottom edge; the acorn is held at the chest.
 function icon(n,o){
  const v=document.createElement('canvas');v.width=v.height=n;const g=v.getContext('2d');g.imageSmoothingEnabled=false;const k=n/512;
  g.drawImage(img,1250,474+70,330,330,0,0,n,n);
  let q=g.createLinearGradient(0,0,0,n);q.addColorStop(0,'#0b56b8b0');q.addColorStop(.6,'#3fb2f080');q.addColorStop(1,'#d6f3ff90');g.fillStyle=q;g.fillRect(0,0,n,n);
  const X=290*k,Y=240*k;g.save();g.translate(X,Y);for(let i=0;i<14;i++){g.rotate(Math.PI/7);const s=g.createLinearGradient(0,0,n*.75,0);s.addColorStop(0,'#fff6b8d0');s.addColorStop(1,'#fff0a020');g.fillStyle=s;g.beginPath();g.moveTo(0,0);g.lineTo(n,-n*.1);g.lineTo(n,n*.1);g.fill()}g.restore();
  const u=o.u*k,x=Math.round(o.x*k),y=Math.round(o.y*k),h=u*33,hero=c=>TrailSquirrel.draw(c,x,y,h,o.pose,o.t||0,[],{hero:Heroes.list?.[0]});
  const t=document.createElement('canvas');t.width=t.height=n;const d=t.getContext('2d');hero(d);d.globalCompositeOperation='source-in';d.fillStyle='#fffbe6';d.fillRect(0,0,n,n);
  for(let i=0;i<16;i++)g.drawImage(t,Math.cos(i*Math.PI/8)*u*.7,Math.sin(i*Math.PI/8)*u*.7);hero(g);
  const a=o.au*k,ax=o.ax*k,ay=o.ay*k;q=g.createRadialGradient(ax,ay,0,ax,ay,a*11);q.addColorStop(0,'#fff3a0d0');q.addColorStop(1,'#ffd84000');g.fillStyle=q;g.fillRect(0,0,n,n);
  acorn(g,ax,ay,a,o.ar||0);
  // Paws over the acorn.
  const paw=(px,py)=>[' KKK ','KoOoK','KOOOK','KOOBK',' KKK '].forEach((r,j)=>[...r].forEach((c,i)=>{const f={K:'#291827',o:'#ff9331',O:'#ed641a',B:'#bf451b'}[c];if(f){g.fillStyle=f;g.fillRect(px*k+i*u,py*k+j*u,u+.5,u+.5)}}));
  (o.paws||[]).forEach(([i,j])=>paw(i,j));
  [[.88,.12,4],[.78,.22,2],[.93,.3,2]].forEach(([i,j,m])=>{const s=u*.45;g.fillStyle='#fff';g.fillRect(i*n-m*s,j*n-s/2,m*s*2,s);g.fillRect(i*n-s/2,j*n-m*s,s,m*s*2)});
  return v.toDataURL().split(',')[1]
 }
 // The same squirrel seen from the front, on its own 40 x 40 grid. size: how much of the picture the grid fills.
 function front(n,o){
  const G=40,P=Array.from({length:G},()=>Array(G).fill(''));
  const C={K:'#291827',D:'#7e2a1f',B:'#9b341e',b:'#bf451b',O:'#ed641a',o:'#ff9331',Y:'#ffc95b',C:'#ffe1a1',W:'#fffae1',P:'#ff9778',R:'#ed292e',S:'#b2202a',w:'#ffffff',N:'#5a2a1c',A:'#a95a1e',a:'#7a3a17',y:'#ffd93b',z:'#ff9d1e',v:'#fffbd0'};
  const layer=(hit,line=true)=>{const L=Array.from({length:G},(_,j)=>Array.from({length:G},(_,i)=>hit(i,j)||''));
   for(let j=0;j<G;j++)for(let i=0;i<G;i++){if(L[j][i])P[j][i]=L[j][i];else if(line&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>L[j+b]?.[i+a]))P[j][i]='K'}};
  const el=(i,j,x,y,rx,ry)=>((i-x)/rx)**2+((j-y)/ry)**2<=1,m=i=>Math.min(i,35-i);
  // Tail
  layer((i,j)=>{const big=el(i,j,31,22,7.4,13),tip=el(i,j,32.5,10.5,6,6.4);if(!big&&!tip)return;const e=(i-31)*.5+(j-10);if(el(i,j,33,9,5,5.4)&&e<5)return e<1?'W':'C';return i>36||j>30?'b':i>33?'O':j<22?'o':'O'});
  // Body, belly, scarf
  layer((i,j)=>el(i,j,17.5,35,9.4,9.5)?(el(i,j,17.5,36,5.4,8)?'C':m(i)<11?'b':'O'):0);
  // Ears
  layer((i,j)=>{const k=m(i);if(j<3||j>11||!el(k,j,9.2,9.5,3.7,6.4))return;return el(k,j,9.4,10,1.9,4)?'P':k<8?'O':'o'});
  // Head
  layer((i,j)=>{const k=m(i);if(!el(i,j,17.5,16.6,12.4,9.4)&&!el(k,j,10.5,20,5.6,5))return;
   if(el(k,j,12.4,21,6.2,4.8)||(k>=16&&j>13))return j>23?'C':'W';if(el(k,j,12.4,19,6.6,6.2))return 'C';
   if(k>=17&&j<13||k>=13&&k<=14&&j>7&&j<11)return 'b';return j<10?'o':i>28?'b':'O'});
  const px=(i,j,w,h,c)=>{for(let y=j;y<j+h;y++)for(let x=i;x<i+w;x++)if(P[y]?.[x]!==undefined)P[y][x]=c};
  for(const x of [10,22]){px(x,15,4,5,'K');px(x+1,14,2,7,'K');px(x+(x>17?1:1),15,2,2,'w');px(x+2,18,1,1,'D')}
  px(7,20,3,2,'P');px(26,20,3,2,'P');
  px(16,19,4,1,'K');px(17,20,2,1,'K');px(14,21,1,1,'K');px(21,21,1,1,'K');px(15,22,6,1,'K');px(16,23,4,1,'R');px(17,22,2,1,'w');px(16,24,4,1,'K');
  layer((i,j)=>j>=26&&j<=27&&i>=10&&i<=25?(j>26?'S':'R'):0);
  // Acorn and paws
  layer((i,j)=>j===27&&i>=17&&i<=18?'N':j>=28&&j<=30&&el(i,j,17.5,31,7,3.6)?((i+j)%2?'A':'a'):j>30&&el(i,j,17.5,30.8,6,7.6)?(i<14&&j<35?'v':i<19?'y':'z'):0);
  layer((i,j)=>{const k=m(i);return el(k,j,10.2,33,2.5,2.4)?(j<33?'o':'O'):0});
  const v=document.createElement('canvas');v.width=v.height=n;const g=v.getContext('2d');g.imageSmoothingEnabled=false;
  if(!o.clear){g.drawImage(img,1250,544,330,330,0,0,n,n);let q=g.createLinearGradient(0,0,0,n);q.addColorStop(0,'#0b56b8b0');q.addColorStop(.6,'#3fb2f080');q.addColorStop(1,'#d6f3ff90');g.fillStyle=q;g.fillRect(0,0,n,n);
   g.save();g.translate(n/2,n*.48);for(let i=0;i<14;i++){g.rotate(Math.PI/7);const s=g.createLinearGradient(0,0,n*.75,0);s.addColorStop(0,'#fff6b8d0');s.addColorStop(1,'#fff0a020');g.fillStyle=s;g.beginPath();g.moveTo(0,0);g.lineTo(n,-n*.1);g.lineTo(n,n*.1);g.fill()}g.restore()}
  if(o.bare)return v.toDataURL().split(',')[1];
  const u=Math.round(n*o.size/G),x=Math.round(n/2-u*G/2+(o.dx||0)*u),y=Math.round(n-u*G+(o.dy||0)*u);
  const all=(f,e)=>P.forEach((r,j)=>r.forEach((c,i)=>{if(c){g.fillStyle=f||C[c];g.fillRect(x+i*u-e,y+j*u-e,u+2*e,u+2*e)}}));all('#fffbe6',u*.7);all(0,0);
  return v.toDataURL().split(',')[1]
 }
 const one={pose:'idle',u:15,x:190,y:590,au:13,ax:318,ay:425,paws:[[205,400],[362,400]]};
 return {'cover-a':scene(1024,500,{...A,...wide}),'icon-side':icon(512,one),'icon-front':front(512,{size:.94,dx:.6,dy:0})}
});
for(const k in art)fs.writeFileSync(path.join(out,k+'.png'),Buffer.from(art[k],'base64'));
await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
