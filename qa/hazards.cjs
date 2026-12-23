// Each stretch must reward the right decision and punish the thoughtless one. Real touches. node qa/hazards.cjs [outdir] [url]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');const QA=require('./steer.cjs');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build52/hazards');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};setTimeout(()=>stop('timeout'),85000).unref();
(async()=>{const srv=process.argv[3]?{url:process.argv[3],close(){}}:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 const open=async(name,w,h,extra={})=>{const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ko-KR'}),p=await x.newPage(),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(s=>{if(!localStorage.getItem('san2.bukhan.1'))localStorage.setItem('san2.bukhan.1',s)},JSON.stringify({introSeen:true,wins:3,guided:true,...extra}));
  await p.goto(srv.url);await p.waitForTimeout(500);
  await p.evaluate(QA.steer);let held=0;const go=async k=>{if(k===held)return;if(held)await p.keyboard.up(held<0?'ArrowLeft':'ArrowRight');held=k;if(k)await p.keyboard.down(k<0?'ArrowLeft':'ArrowRight')};
  const near=async()=>{for(let n=0;n<80;n++){const k=await p.evaluate(()=>Walk.need());await go(k);if(!k)return;await p.waitForTimeout(12)}await go(0)};
  return {p,errors,x,go,near,shot:t=>p.screenshot({path:path.join(out,name+'-'+t+'.png')}),tap:d=>p.touchscreen.tap(w/2+d.x*d.S,h*.5)}};
 // A plain hike moved to the first ledge of one kind.
 const setup=(p,kind)=>p.evaluate(kind=>{save.steep=false;const k=['rock','run','swing','mist','fake'].indexOf(kind);let i=-1;
   for(let n=0;n<60&&i<0;n++){start(false,false,false,k===3,k===4);i=run.levels.findIndex((l,j)=>j>4&&j<12&&l.hz===kind&&(kind==='run'||!run.levels[j-1].hz))}
   if(i<0)return -1;run.i=run.cam=kind==='run'?i:i-1;run.land=clock;run.hp=3;run.rope=2;run.tide=-9;run.hazard='';screens('play');Hazard.landed();return run.i},kind);
 const state=p=>p.evaluate(()=>({mode,i:run.i,miss:run.misses,fly:!!fly,S,danger:!fly&&Hazard.danger(),x:fly?0:clamp(arrival()-drift(),-190,190),seen:fly?0:pos(run.i+1,clock)-drift(),twin:run.levels[run.i+1]?.twin,sp:Math.abs(pos(run.i+1,clock+.05)-pos(run.i+1,clock))}));
 async function kinds(){const {p,shot,tap,near,errors,x}=await open('kinds',412,915);
  const settle=async()=>{await p.waitForTimeout(80);await p.waitForFunction(()=>!fly);return state(p)};
  for(const kind of ['rock','run','swing','mist','fake']){
   for(const good of [true,false]){
    let from=await setup(p,kind);assert(from>=0,kind+' appears');await p.waitForTimeout(60);
    // A false ledge out of reach cannot fool anyone, so take a hike where it is close enough.
    if(kind==='fake'&&!good)for(let n=0;n<40&&await p.evaluate(()=>{const t=run.levels[run.i+1].twin;return Math.abs(Walk.short(t)-t)>12});n++)from=await setup(p,kind);
    else await near();
    let s=await state(p);
    if(good){if(kind==='rock')for(let n=0;n<200&&(s.danger||n<1);n++){if(!global.rockShot&&s.danger&&n>4){global.rockShot=1;await shot(kind)}await p.waitForTimeout(16);s=await state(p)}
     if(kind==='mist')await p.waitForTimeout(100);if(kind==='fake'){await p.waitForTimeout(260);await shot(kind)}if(kind!=='rock'&&kind!=='fake')await shot(kind);s=await state(p);await tap(s)}
    else{if(kind==='rock'){for(let n=0;n<300&&!s.danger;n++){await p.waitForTimeout(16);s=await state(p)}await p.waitForTimeout(150);s=await state(p);await tap(s)}
     if(kind==='run')await p.waitForTimeout(250+1000*await p.evaluate(()=>limit()));
     if(kind==='swing'){/* aim at where it is now, when that is clearly wrong */await p.waitForFunction(()=>Math.abs(arrival()-Walk.short(pos(run.i+1,clock)))>landingWidth(run.levels[run.i+1])+16,null,{polling:8});s=await state(p);await tap({...s,x:s.seen})}
     if(kind==='mist'){await p.waitForTimeout(1500);assert(await p.evaluate(()=>Hazard.hidden(run.i+1)),'mist closes');await shot('mist-closed');await tap({...s,x:s.x>await p.evaluate(()=>feet()-drift())?-190:190})}
     if(kind==='fake')await tap({...s,x:s.twin})}
    s=await settle();
    if(good)assert(s.i===from+1&&!s.miss,kind+' right choice '+JSON.stringify(s));else{assert(s.i===from&&s.miss===1,kind+' careless '+JSON.stringify(s));await shot(kind+'-miss')}
   }console.log('PASS',kind)}
  // Waiting costs something, a late fall returns to camp once, and the second one ends the hike.
  await p.evaluate(()=>{start();run.i=run.cam=9;run.land=clock;run.levels[9].crack=false;run.levels[9].hz='';run.tide=6.9;screens('play')});
  await p.waitForFunction(()=>run.i-run.tide<.9);await shot('tide');await p.waitForFunction(()=>run.misses===1,null,{timeout:9000});
  await p.evaluate(()=>{run.route='forest';generate(13,24);run.i=run.cam=15;run.hp=1;run.rope=0;run.land=clock;miss('rock')});await p.waitForTimeout(500);await shot('camp');
  assert.deepEqual(await p.evaluate(()=>[mode,run.i,run.hp,run.camped]),['play',12,1,true]);
  await p.evaluate(()=>{run.hp=1;run.rope=0;miss()});await p.waitForFunction(()=>mode==='lost');await shot('lost');
  assert.equal(await p.evaluate(()=>save.losses[0]),1);await p.tap('[data-id=retry]');assert.equal(await p.evaluate(()=>run.rope),2,'extra rope after a loss');
  // Steep trail: chosen on the peak list, saved, no second chance.
  await p.evaluate(()=>{delete save.trip;screens('routes')});await p.waitForTimeout(300);await p.tap('[data-id=steep-1]');await p.waitForTimeout(400);await shot('steep');
  await p.tap('[data-id=start]');await p.waitForFunction(()=>mode==='play');assert(await p.evaluate(()=>run.steep&&run.plan.length>50));
  await p.evaluate(()=>finish(true));await p.waitForTimeout(1300);await shot('steep-win');assert.equal(await p.evaluate(()=>save.steepWins),1);
  assert.deepEqual(errors,[]);console.log('PASS tide camp help steep');await x.close()}
 // Whole stretches at real speed, saved and resumed halfway.
 async function climb(k,w,h){const {p,shot,tap,go,errors,x}=await open('climb'+k,w,h);
  await p.tap('[data-id=routes]');await p.evaluate(id=>document.querySelector('[data-id='+id+']').click(),['start','seorak','halla','jiri','wol'][k]);await p.waitForFunction(()=>mode==='play');
  const end=Date.now()+58000,met=new Set();let resumed=false,n=0;
  while(Date.now()<end){
   const s=await p.evaluate(()=>({mode,i:run.i,fly:!!fly,lift:!!fly?.lift&&!fly.glide&&!fly.returning&&fly.elapsed>.15,S,hz:mode==='play'?Hazard.here():'',wait:mode==='play'&&!fly&&(Hazard.danger()||grip()&&Math.abs(tension())>.35||grove()&&!canPick()),steer:mode==='play'&&!fly?steer():0,x:mode==='play'&&!fly?clamp(arrival()-drift(),-190,190):0}));await go(s.steer);
   if(s.hz)met.add(s.hz);if(s.i>=27||s.mode==='lost'||s.mode==='win')break;
   if(s.mode==='path'||s.mode==='power'){await p.evaluate(()=>ui.querySelector('.gold').click());await p.waitForTimeout(120);continue}
   if(s.i===9&&!resumed&&!s.fly){resumed=true;await go(0);const a=await p.evaluate(()=>JSON.stringify(run.levels.map(l=>l.hz||'')));await p.evaluate(()=>screens('pause'));await p.reload();await p.waitForTimeout(500);await p.evaluate(QA.steer);await p.tap('[data-id=continue]');await p.waitForFunction(()=>mode==='play');assert.equal(await p.evaluate(()=>JSON.stringify(run.levels.map(l=>l.hz||''))),a,'saved stretch');continue}
   if(s.lift||!s.fly&&!s.wait&&!s.steer){await tap(s);await p.waitForTimeout(60);if(++n%9===0)await shot('s'+n)}else await p.waitForTimeout(14)}
  const r=await p.evaluate(()=>({mode,i:run.i,miss:run.misses,min:+(clock/60).toFixed(2)}));assert(r.i>=24,k+' climbs '+JSON.stringify(r));assert(met.size>=2,'variety');assert.deepEqual(errors,[]);console.log('PASS climb',k,JSON.stringify(r),[...met].join('+'));await x.close()}
 try{await Promise.all([kinds(),climb(0,390,780),climb(2,360,640),climb(4,844,390)])}catch(e){stop(e.stack)}finally{await b.close();srv.close()}})();
