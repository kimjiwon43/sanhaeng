// Real clock, real keys and touches: climb the first camp on all five ranges.
// Includes one deliberate miss, a ring, pause/resume, and effect bookkeeping.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const out=path.resolve(__dirname,'../Build54/play');fs.mkdirSync(out,{recursive:true});
const views=[[390,780,'ko'],[360,640,'en'],[1280,720,'zh'],[844,390,'ko'],[430,932,'en']];
(async()=>{
 const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required']});
 async function climb(k){
  const [w,h,lang]=views[k],ctx=await b.newContext({viewport:{width:w,height:h},reducedMotion:k===4?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>m.type()==='error'&&!/favicon/.test(m.location().url)&&errors.push(m.text()));
  await p.goto(srv.url+'?qa');const click=id=>p.click('[data-id="'+id+'"]');
  await click('lang-'+lang);await click('rangeHub');await click('rangeK'+k);await click('rangeR0');
  const gap=await p.evaluate(()=>Traverse.statTop()*S-ui.querySelector('#bar').getBoundingClientRect().bottom);
  assert(gap>=2,'stats hidden under the bar '+gap);
  await p.mouse.move(w/2,h*.6);
  const down=()=>k%2?p.mouse.down():p.keyboard.down('Space'),up=()=>k%2?p.mouse.up():p.keyboard.up('Space');
  let fxPeak=0,stars=0;
  // Let go far from the ledge.
  if(k>=2)await down();if(k===4)await up();
  await p.waitForFunction(()=>!Traverse.game.meter().ok);
  if(k<2||k===4)await down();await up();
  await p.waitForFunction(()=>Traverse.game.state==='fall');await p.waitForTimeout(90);await p.screenshot({path:path.join(out,k+'-miss.png')});
  await p.waitForFunction(()=>Traverse.game.state==='ready');
  assert.deepEqual(await p.evaluate(()=>[Traverse.game.a.i,Traverse.game.a.miss,Traverse.game.a.ropes]),[0,1,1]);
  for(let guard=0;guard<40;guard++){
   const s=await p.evaluate(()=>({m:mode,i:Traverse.game.a.i,ring:!!Traverse.game.next()?.spring,n:RangeFx.count}));
   if(s.m==='rangeCamp')break;fxPeak=Math.max(fxPeak,s.n);
   if(s.i===6&&!stars){stars=1;await click('rangePause');await p.waitForTimeout(150);await p.screenshot({path:path.join(out,k+'-pause.png')});await click('rangeResume');await p.mouse.move(w/2,h*.6)}
   if(k>=2){await down();if(k===4)await up()}
   await p.waitForFunction(()=>{const g=Traverse.game,m=g.meter();return g.state==='fall'||m.ok&&Math.abs(m.path-m.goal)<12});
   if(k<2||k===4)await down();await up();
   if(s.ring){await p.waitForTimeout(210);await down();await up()}
   if(s.i===13){await p.waitForTimeout(200);await p.screenshot({path:path.join(out,k+'-air.png')})}
   await p.waitForFunction(()=>['ready','done'].includes(Traverse.game.state))
  }
  await p.waitForTimeout(350);await p.screenshot({path:path.join(out,k+'-camp.png')});
  const r=await p.evaluate(()=>({mode,i:Traverse.game.a.i,miss:Traverse.game.a.miss,best:Traverse.game.a.best,rings:Traverse.game.a.rings,sound:save.sound,audio:ac?.state}));
  assert.equal(r.mode,'rangeCamp');assert.equal(r.i,24);assert.equal(r.rings,2);assert(fxPeak>0&&fxPeak<400);assert.deepEqual(errors,[]);
  await click('rangeP1');await p.waitForTimeout(500);await p.screenshot({path:path.join(out,k+'-zone2.png')});
  console.log('PASS',k,w+'x'+h,lang,JSON.stringify({...r,fxPeak}));await ctx.close()
 }
 const all=await Promise.allSettled([0,1,2,3,4].map(climb));
 for(const r of all)if(r.status==='rejected'){console.log('FAIL',r.reason.stack);process.exitCode=1}
 await b.close();srv.close()
})();
