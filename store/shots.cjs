// Store pictures, taken from the running game. node store/shots.cjs
const {chromium}=require('playwright-core'),fs=require('fs');(async()=>{const srv=await require('../qa/serve.cjs')(),b=await chromium.launch({channel:'chrome'});
const text={ko:'ko-KR',en:'en-US',zh:'zh-CN'};
const one=async l=>{const dir=`store/${text[l]}`;fs.mkdirSync(dir,{recursive:true});const p=await b.newPage({viewport:{width:360,height:640},deviceScaleFactor:3});const E=[];p.on('pageerror',e=>E.push(e.stack));
await p.goto(srv.url);await p.evaluate(l=>localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,wins:4,guided:true,sound:false,lang:l,ranks:{0:3,1:1}})),l);await p.reload();
let n=0;const s=async(t=600)=>{await p.waitForTimeout(t);await p.screenshot({path:`${dir}/${++n}.png`})};
await s(1500);
const at=(k,r,i,x)=>p.evaluate(([k,r,i,x])=>{save.traverse={trips:{[k]:Object.assign(RangeEngine.fresh(k,r),{i},x)},best:{},last:k};for(let j=0;j<r;j++)save.traverse.best[k*10+j]={score:14000+j*777,medal:j%2,time:200,rank:(j+1)%4};Traverse.act('rangeK'+k);Traverse.act('rangeResume')},[k,r,i,x]);
await at(1,5,30,{score:3400,stars:4,friends:2});await s(500);
await at(2,5,11,{score:1200});await s(500);
await at(3,5,52,{score:9100,stars:6,friends:3});await s(500);
await at(4,5,24,{camp:true,score:5200});await s();
await at(0,5,95,{score:18420,stars:9,friends:4,best:11,miss:2,time:241,rings:3,seals:2});await p.evaluate(()=>{const g=Traverse.game;for(let j=0;j<900&&g.meter().u<1;j++)Traverse.tick(1/60);Traverse.down('q');Traverse.up('q')});await p.waitForFunction(()=>mode==='rangeWin');await s(1300);
await p.evaluate(()=>{save.traverse.trips={};screens('routes')});await s();
if(E.length)throw Error(E[0]);await p.close()};
await Promise.all(Object.keys(text).map(one));
// Icon and feature graphic, drawn with the game's own squirrel and logo screen.
const p=await b.newPage({viewport:{width:1024,height:500}});await p.goto(srv.url+'?qa');await p.waitForTimeout(500);
const art=await p.evaluate(()=>{const mk=(n,bg,k,cx,by)=>{const v=document.createElement('canvas');v.width=v.height=n;const g=v.getContext('2d');g.imageSmoothingEnabled=false;
 if(bg){const u=n/32,r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x*u,y*u,w*u,h*u)};r(0,0,32,32,'#2fa9c9');r(0,0,32,9,'#1f8bb4');r(22,3,6,6,'#ffd75e');r(23,2,4,8,'#ffd75e');r(21,4,8,4,'#ffd75e');
 for(let i=0;i<13;i++){r(9-i*.9|0,11+i,Math.ceil(2+i*1.9),1,i<4?'#f4fbff':'#3a7f8f');r(24-i*.8|0,14+i,Math.ceil(2+i*1.7),1,i<3?'#f4fbff':'#2f6b80')}
 r(0,25,32,7,'#4aa04a');r(0,25,32,1,'#9be36a');r(0,28,32,4,'#4a3d55')}
 if(k)TrailSquirrel.draw(g,cx*n,by*n,k*n,'idle',0,[],{hero:Heroes.list?.[0]});return v.toDataURL().split(',')[1]};
 return {icon:mk(512,1,.66,.58,.83),bg:mk(432,1,0),fg:mk(432,0,.44,.55,.72)}});
for(const k in art)fs.writeFileSync(`Build54/${k}.png`,Buffer.from(art[k],'base64'));
await b.close();srv.close()})()
