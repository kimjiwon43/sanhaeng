// Walking on the ledge with real keys and two real fingers: reach, pinecones, slides, ranges, and a clear view. node qa/walk.cjs [outdir] [url]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build57/walk'),url=process.argv[3];fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=url?{url,close(){}}:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const open=async(w,h)=>{const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ko-KR'}),p=await x.newPage(),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(()=>{if(!localStorage.getItem('san2.bukhan.1'))localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,wins:3,guided:true}))});
  await p.goto(url||srv.url);await p.waitForTimeout(400);return {p,x,errors,shot:t=>p.screenshot({path:path.join(out,w+'-'+t+'.png')})}};
 // A quiet spot of a new hike, with ledge 7 and 8 set for the case.
 const stand=(p,here,next)=>p.evaluate(([here,next])=>{start();run.plan.fill('');run.i=run.cam=7;run.first=false;run.hp=3;run.rope=2;run.land=clock;run.tide=-9;run.offset=0;delete run.cone;
   Object.assign(run.levels[7],{x:0,w:110,hz:'',crack:false,moving:false,star:0,rock:false},here);Object.assign(run.levels[8],{x:120,w:80,hz:'',crack:false,moving:false,star:0,rock:false,lookout:null},next);rescuePads[8]=undefined;screens('play')},[here,next]);
 const get=p=>p.evaluate(()=>({i:run.i,miss:run.misses,o:run.offset,S,x:clamp(arrival()-drift(),-190,190),need:Walk.need()}));
 const landed=p=>p.waitForFunction(()=>!fly);
 async function base(w,h){
  const {p,x,errors,shot}=await open(w,h),tapAt=async s=>{await p.touchscreen.tap(w/2+s.x*s.S,h*.45);await p.waitForTimeout(80);await landed(p)};
  await stand(p,{},{x:150});let s=await get(p);assert.equal(s.need,1,'too far');await shot('far');await tapAt(s);s=await get(p);assert.deepEqual([s.i,s.miss],[7,1],'a jump from the middle falls short');
  await stand(p,{},{x:150});await p.keyboard.down('ArrowRight');await p.waitForTimeout(120);await shot('step');await p.waitForFunction(()=>!Walk.need());await p.keyboard.up('ArrowRight');s=await get(p);assert(s.o>10&&s.o<55);await tapAt(s);s=await get(p);assert.deepEqual([s.i,s.miss],[8,0],'from the edge it lands');
  // Arrows still correct a jump in the air, and still aim after A.
  await stand(p,{},{x:0});await p.keyboard.press('Space');const end=await p.evaluate(()=>fly.end);await p.keyboard.press('ArrowRight');assert(await p.evaluate(e=>fly&&fly.end>e+10,end),'air steering');await landed(p);
  await stand(p,{},{x:0});await p.keyboard.press('a');const x0=await p.evaluate(()=>aim.x);await p.keyboard.press('ArrowRight');assert.equal(await p.evaluate(()=>aim.x),x0+10);assert.equal((await get(p)).o,0);await p.evaluate(()=>{aim=null});
  // Walking never falls off an ordinary ledge.
  await stand(p,{},{});await p.keyboard.down('ArrowLeft');await p.waitForTimeout(900);await shot('edge');await p.keyboard.up('ArrowLeft');s=await get(p);assert.equal(s.miss,0);assert(s.o<-40);
  // Pinecones.
  await stand(p,{hz:'drop'},{});await p.waitForTimeout(1050);await shot('drop');await p.waitForFunction(()=>run.misses===1,null,{timeout:2500});
  await stand(p,{hz:'drop'},{});await p.waitForTimeout(500);await p.keyboard.down('ArrowRight');await p.waitForTimeout(330);await p.keyboard.up('ArrowRight');await p.waitForFunction(()=>run.cone.hit||run.misses);assert.equal((await get(p)).miss,0,'stepped aside');
  // Slides.
  await stand(p,{hz:'slip',w:90},{});await p.waitForTimeout(800);await shot('slip');await p.waitForFunction(()=>run.misses===1,null,{timeout:4000});
  await stand(p,{hz:'slip',w:90},{});await p.keyboard.down('ArrowRight');await p.waitForTimeout(2600);await p.keyboard.up('ArrowRight');s=await get(p);assert.equal(s.miss,0);assert(s.o>20);
  // The same at every frame rate, from 120 down to the slowest frame the game allows.
  const slow=await p.evaluate(()=>{const bad=[];for(const dt of [1/120,1/60,1/30,1/20])for(const next of [120,-120]){
    start();run.plan.fill('');run.i=7;run.first=false;run.offset=0;Object.assign(run.levels[7],{x:0,w:90,hz:'slip',crack:false,moving:false});Object.assign(run.levels[8],{x:next,w:80});run.land=clock-9;
    const up=-Walk.lean(run);Walk.set('qa',up);for(let t=0;t<4;t+=dt)if(Walk.tick(dt)){bad.push('fell '+dt+' '+next);break}
    Walk.set('qa',0);run.offset=0;let fell=false;for(let t=0;t<6&&!fell;t+=dt)fell=Walk.tick(dt)==='slip';if(!fell)bad.push('stayed '+dt+' '+next)}
    return bad});assert.deepEqual(slow,[],'slides at every frame rate');
  // A vanished ledge must leave the view open: sample the picture where the old mist lay.
  await stand(p,{},{hz:'mist',x:60});await p.waitForTimeout(1500);assert(await p.evaluate(()=>Hazard.hidden(8)));await shot('vanish');
  const white=await p.evaluate(()=>{const y=Math.round(H*.735-120),d=canvas.getContext('2d').getImageData(0,Math.max(0,y-40),W,80).data;let n=0;for(let j=0;j<d.length;j+=4)if(d[j]>215&&d[j+1]>225&&d[j+2]>230)n++;return n/(d.length/4)});assert(white<.12,'white cover '+white.toFixed(2));
  // One thumb holds the pad while another finger jumps.
  await stand(p,{},{x:150});const pad=await p.locator('#pads button').nth(1).boundingBox();assert(pad.width>=44&&pad.height>=44&&pad.x+pad.width<=w&&pad.y+pad.height<=h,'pad size');
  const cdp=await x.newCDPSession(p),a={x:pad.x+pad.width/2,y:pad.y+pad.height/2,id:1};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});await p.waitForFunction(()=>!Walk.need());await shot('pad');s=await get(p);
  const t={x:w/2+s.x*s.S,y:h*.45,id:2};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a,t]});await p.waitForTimeout(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[t]});await p.waitForTimeout(80);await landed(p);s=await get(p);assert.deepEqual([s.i,s.miss],[8,0],'two fingers');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(60);assert.equal(await p.evaluate(()=>Walk.dir()),0,'pad released');
  // Nothing on screen sits under the pads.
  const over=await p.evaluate(()=>{const q=[...document.querySelectorAll('#pads button')].map(e=>e.getBoundingClientRect());return [...ui.querySelectorAll('#foot .tag,#skills button,#bar>*')].filter(e=>{const r=e.getBoundingClientRect();return q.some(k=>r.left<k.right-2&&r.right>k.left+2&&r.top<k.bottom-2&&r.bottom>k.top+2)}).map(e=>e.textContent.slice(0,30))});assert.deepEqual(over,[]);
  // A hike saved by an earlier build keeps its own rules: no pads, no reach.
  await stand(p,{},{x:150});await p.evaluate(()=>{delete run.walk;screens('play')});await p.waitForTimeout(60);assert.deepEqual(await p.evaluate(()=>[document.getElementById('pads').hidden,Walk.need()]),[true,0]);await tapAt(await get(p));s=await get(p);assert.deepEqual([s.i,s.miss],[8,0],'old hike');
  await p.evaluate(()=>screens('pause'));await p.waitForTimeout(80);assert(await p.evaluate(()=>document.getElementById('pads').hidden));
  assert.deepEqual(errors,[]);console.log('PASS base',w+'x'+h);await x.close()
 }
 async function range(k,w,h){
  const {p,x,errors,shot}=await open(w,h);
  const at=kind=>p.evaluate(([k,kind])=>{for(let r=1;r<10;r++){const a=RangeEngine.fresh(k,r),l=RangeEngine.create(a).levels,b=l.find(v=>v[kind]&&v.i%12>1);if(b){a.i=b.i;save.traverse={trips:{[k]:a},best:{},last:k};Traverse.act('rangeK'+k);Traverse.act('rangeResume');return [b.nut||0,save.nuts]}}},[k,kind]);
  await at('cone');await p.waitForFunction(()=>Traverse.game.rain?.t>1);await shot('range'+k+'-cone');await p.waitForFunction(()=>Traverse.game.a.miss===1);
  await at('cone');await p.waitForFunction(()=>Traverse.game.rain?.t>.4);await p.keyboard.down('ArrowRight');await p.waitForTimeout(260);await p.keyboard.up('ArrowRight');
  const kept=await p.evaluate(()=>new Promise(ok=>{const g=Traverse.game,x=g.rain.x,t=()=>g.a.miss?ok(false):g.rain&&g.rain.t>g.rain.long?ok(Math.abs(g.off-x)>20):requestAnimationFrame(t);t()}));assert(kept,'range step aside');
  const [side,nuts]=await at('nut');await p.waitForTimeout(150);await shot('range'+k+'-nut');await p.keyboard.down(side<0?'ArrowLeft':'ArrowRight');await p.waitForFunction(n=>save.nuts===n+1,nuts);await p.keyboard.up(side<0?'ArrowLeft':'ArrowRight');
  assert.deepEqual(errors,[]);console.log('PASS range',k);await x.close()
 }
 const all=await Promise.allSettled([base(390,780),base(320,568),base(844,390),range(0,390,780),range(1,360,640),range(2,430,932),range(3,390,780),range(4,390,780)]);
 for(const r of all)if(r.status==='rejected'){console.log('FAIL',r.reason.stack.split('\n').slice(0,9).join('\n'));process.exitCode=1}
 await b.close();srv.close()})();
