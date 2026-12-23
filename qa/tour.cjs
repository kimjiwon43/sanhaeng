// Grand Traverse: unlock, five peaks in a row, carried hearts and ropes, resume, laps, defeat, small screens in three languages, trail list clear of the pads.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build57/tour');fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});let bad=0;
const one=async([w,h,lang])=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>E.push(e.stack));
 const put=x=>p.evaluate(([l,x])=>localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,guided:true,sound:false,lang:l,...x})),[lang,x]),load=async()=>{await p.reload();await p.waitForTimeout(500)};
 const words=async()=>{const t=await p.evaluate(()=>ui.innerText);assert(!/undefined|NaN/.test(t),t);if(lang!=='ko')assert(!/[가-힣]/.test(t),'untranslated '+t);assert(await p.evaluate(()=>[...ui.querySelectorAll('.panel>button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth)),'buttons fit');assert(await p.evaluate(()=>{const e=ui.querySelector('.panel');return e.scrollWidth<=e.clientWidth+1}),'text runs past the panel')};
 await p.goto(srv.url);await put({wins:2,seorakWins:1});await load();await p.evaluate(()=>screens('routes'));assert.equal(await p.locator('[data-id=tour]').count(),0,'locked before three peaks');await p.evaluate(()=>{Tour.go()});assert.equal(await p.evaluate(()=>mode),'routes');
 await put({wins:3,seorakWins:1,hallaWins:1});await load();await p.evaluate(()=>screens('routes'));await words();await p.locator('[data-id=tour]').scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/${lang}-${w}-menu.png`});await p.click('[data-id=tour]');
 let steps=0,nuts;for(let n=0;n<6;n++){
  const s=await p.evaluate(()=>({mode,k:course(run),n:run.tour?.n,tour:save.tour,top:topStep(),hp:run.hp,rope:run.rope,heat:run.heat}));assert.equal(s.mode,'play');assert.equal(s.k,n%5);assert.equal(s.n,n);assert.equal(s.tour,undefined);assert(s.top>=108);
  if(n){assert.equal(s.hp,2);assert.equal(s.rope,3)}if(n===5)assert(s.heat>=1,'second lap is rougher');
  if(n===1){await load();assert.equal(await p.evaluate(()=>{restoreTrip();return run.tour.n+mode}),'1play','a saved hike keeps the traverse')}
  await p.evaluate(()=>{run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=topStep();run.hp=1;run.rope=2;finish(true)});steps+=s.top;
  const r=await p.evaluate(()=>({mode,t:save.tour,best:save.tourBest,laps:save.tourLaps||0,trip:save.trip}));assert.equal(r.mode,'win');assert.equal(r.t.n,n+1);assert.equal(r.t.steps,steps);assert.equal(r.best.steps,steps);assert.equal(r.laps,n>=4?1:0);assert.equal(r.trip,undefined);
  await words();if(n===0||n===4){await p.locator('[data-id=tour]').scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/${lang}-${w}-win${n}.png`})}
  if(n===2){await load();await p.evaluate(()=>screens('routes'));await words()}
  await p.click('[data-id=tour]')}
 await p.evaluate(()=>{run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=20;finish(false)});await words();await p.screenshot({path:`${out}/${lang}-${w}-lost.png`});
 assert.deepEqual(await p.evaluate(()=>[mode,save.tour??null,save.tourBest.n,save.tourBest.steps]),['lost',null,6,steps+20]);
 // A broken value is refused, an ordinary hike carries nothing.
 assert(await p.evaluate(()=>{try{checkProfile({...save,tour:{n:-1}});return false}catch{return true}}));await p.evaluate(()=>{start()});assert.equal(await p.evaluate(()=>run.tour),undefined);
 if(w>=900){const o=await p.evaluate(()=>{run.route='forest';generate(13,24);screens('play');Walk.show();const a=document.querySelector('.hikeGuide').getBoundingClientRect();return [...document.querySelectorAll('#pads button')].map(e=>{const q=e.getBoundingClientRect();return q.left<a.right&&q.right>a.left&&q.top<a.bottom&&q.bottom>a.top})});assert.deepEqual(o,[false,false],'trail list covers a walking button');await p.waitForTimeout(200);await p.screenshot({path:`${out}/${lang}-${w}-guide.png`})}
 assert.deepEqual(E,[]);console.log('PASS',w+'x'+h,lang);await c.close()};
for(const r of await Promise.allSettled([[360,640,'ko'],[320,568,'en'],[844,390,'zh'],[960,540,'en'],[960,640,'ko'],[1280,720,'zh']].map(one)))if(r.status==='rejected'){bad=1;console.log('FAIL',r.reason.stack)}
await b.close();srv.close();process.exitCode=bad})();
