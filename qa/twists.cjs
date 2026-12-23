// Five Ranges stretches: a well-timed press lands, a careless one falls; hearts, camp return, old trips. node qa/twists.cjs [outdir] [url]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build51/twists'),url=process.argv[3];fs.mkdirSync(out,{recursive:true});
(async()=>{
 const srv=url?null:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const open=async(w,h,lang='ko')=>{
  const ctx=await b.newContext({viewport:{width:w,height:h}}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.stack));await p.goto((url||srv.url)+'?qa');
  await p.evaluate(l=>{save.sound=false;save.lang=l},lang);return {ctx,p,errors}
 };
 // Put a fresh trip at one step, as a saved game would.
 const at=(p,k,r,i,extra={})=>p.evaluate(([k,r,i,extra])=>{const a=Object.assign(RangeEngine.fresh(k,r),{i},extra);save.traverse={trips:{[k]:a},best:{},last:k};store();Traverse.act('rangeK'+k);Traverse.act('rangeResume')},[k,r,i,extra]);
 // The page watches the pass every frame and presses the real key handler.
 const jump=(p,k,good)=>p.evaluate(([k,good])=>new Promise(done=>{
   const key=t=>document.body.dispatchEvent(new KeyboardEvent('key'+t,{code:'Space',bubbles:true})),a=Traverse.game.a,i=a.i,miss=a.miss;let shot=false;
   if(k>=2)key('down');if(k===4)key('up');
   const t=()=>{
     const g=Traverse.game,m=g.meter();
     if(a.i>i)return done('land');if(a.miss>miss)return done('fall');
     if(!shot&&(good?m.ok&&Math.abs(m.path-m.goal)<11&&!m.rock:!m.ok&&m.u>.12)){shot=true;if(k===2||k===3)key('up');else{key('down');key('up')}}
     requestAnimationFrame(t)
   };t()
 }),[k,good]);
 const jobs=[0,1,2,3,4].map(k=>async()=>{
  const {ctx,p,errors}=await open(...[[390,780],[320,568],[1100,620],[360,640],[430,932]][k]);
  const spots=await p.evaluate(k=>{const o={};for(let r=2;r<10;r++)for(const b of RangeEngine.create(RangeEngine.fresh(k,r)).levels)if(b.twist&&!b.extra&&!o[b.twist]&&b.i!==b.leg)o[b.twist]=[r,b.i-1];return o},k);
  assert.equal(Object.keys(spots).length,6,JSON.stringify(spots));
  for(const [t,[r,i]] of Object.entries(spots)){
   await at(p,k,r,i);assert(await p.evaluate(t=>Traverse.game.has(t),t));
   assert.equal(await jump(p,k,true),'land',k+t);
   await at(p,k,r,i);assert.equal(await jump(p,k,false),'fall',k+t);
   if(t==='chase'){ // Waiting is punished, and only here.
    await at(p,k,r,i);await p.waitForFunction(()=>Traverse.game.a.miss===1)
   }
   await at(p,k,r,i);await p.waitForTimeout(900);await p.screenshot({path:path.join(out,k+'-'+t+'.png')});
   if(t!=='chase')assert.equal(await p.evaluate(()=>Traverse.game.a.miss),0,'idle '+k+t)
  }
  // Out of hearts: back to the camp with its score, and the trip still loads after a reload.
  await at(p,k,4,29,{hp:1,ropes:0,score:900,camped:{i:24,score:700,stars:1,friends:1,rings:0,seals:0}});
  await jump(p,k,false);await p.waitForFunction(()=>Traverse.game.a.i===24);
  await p.waitForTimeout(500);await p.screenshot({path:path.join(out,k+'-return.png')});
  assert.deepEqual(await p.evaluate(()=>{const a=Traverse.game.a;return [a.hp,a.ropes,a.score,a.returns,a.stars]}),[3,2,700,1,1]);
  await p.reload();assert.deepEqual(await p.evaluate(k=>{const a=save.traverse.trips[k];return [a.i,a.hp,a.camped.i]},k),[24,3,24]);
  // A trip begun in an earlier build keeps its old rules.
  await at(p,k,4,29,{edition:45,hp:undefined,ropes:0});
  assert(!(await p.evaluate(()=>Traverse.game.levels.some(l=>l.twist)||Traverse.game.has('fast'))));
  await jump(p,k,false);await p.waitForFunction(()=>Traverse.game.state!=='fall');assert.equal(await p.evaluate(()=>Traverse.game.a.i),29);
  assert.deepEqual(errors,[]);console.log('PASS',['Taebaek','Odae','Songni','Naejang','Geumgang'][k],Object.keys(spots).join(' '),'· return to camp · old trip');await ctx.close()
 });
 // Nothing may spill out of its frame, in three languages on small and wide screens.
 for(const [w,h,lang] of [[320,568,'en'],[360,640,'zh'],[844,390,'en'],[390,780,'ko']])jobs.push(async()=>{
  const {ctx,p,errors}=await open(w,h,lang);
  await p.evaluate(()=>{Object.assign(save,{wins:5,seorakWins:1,hallaWins:1,jiriWins:1,wolWins:1,nuts:1240,wood:130,ore:120,hut:3});start()});
  for(const n of ['home','routes','hut','pets','shop','store','quests','goals','album','book','views','records','trek','sky','atlas','gems','pause','rangeHub','rangeK2','lantern','settings']){
   await p.evaluate(n=>{if(n.startsWith('range'))Traverse.act(n);else if(n!=='settings')screens(n)},n);
   await p.waitForTimeout(90);
   const bad=await p.evaluate(()=>[...ui.querySelectorAll('.panel,.panel button,.panel h2,.panel .cost,#foot button,#bar>*')].filter(e=>{
     const r=e.getBoundingClientRect(),o=e.closest('.panel')?.getBoundingClientRect();
     return r.width&&(r.right>innerWidth+1||r.left<-1||o&&(r.right>o.right+1||r.left<o.left-1)||e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).overflow==='visible')
   }).map(e=>e.className+':'+e.textContent.slice(0,40)));
   assert.deepEqual(bad,[],[w,lang,n].join(' '));
   if(w===320)await p.screenshot({path:path.join(out,'en-'+n+'.png')})
  }
  assert.deepEqual(errors,[]);console.log('PASS layout',w+'x'+h,lang);await ctx.close()
 });
 const all=[];for(let i=0;i<jobs.length;i+=5)all.push(...await Promise.allSettled(jobs.slice(i,i+5).map(f=>f())));
 for(const r of all)if(r.status==='rejected'){console.log('FAIL',r.reason.stack.split('\n').slice(0,14).join('\n'));process.exitCode=1}
 await b.close();srv?.close()
})();
