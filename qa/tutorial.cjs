// The tutorial from an empty save, with real taps and keys: every step to the end, free falls, skip, replay, three languages. node qa/tutorial.cjs [outdir]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert'),{chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build69/tutorial');fs.mkdirSync(out,{recursive:true});
setTimeout(()=>{console.log('ERROR timeout');process.exit(1)},240000).unref();
(async()=>{
 const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 const state=p=>p.evaluate(()=>{const g=run?.guide,live=mode==='play'&&!fly;return {mode,i:run?.i,n:g?g.n:-1,id:g?Tutorial.steps[g.n].id:'',fly:!!fly,need:live?Walk.need():0,u:live&&grip()?tension():0,grip:live&&grip(),wait:live&&Hazard.danger(),x:live?W/2+arrival():0,S,hp:run?.hp,rope:run?.rope,text:document.querySelector('#coach p')?.innerText||'',note:document.querySelector('#coach small')?.innerText||''}});
 const open=async(name,w,h,locale,touch)=>{
  const c=await b.newContext({viewport:{width:w,height:h},locale,...(touch?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.setDefaultTimeout(6000);p.E=[];p.on('pageerror',e=>p.E.push(e.stack));
  await p.goto(srv.url);await p.waitForTimeout(600);await (touch?p.tap('#intro button'):p.click('#intro button'));await p.waitForTimeout(700);
  p.shot=t=>p.screenshot({path:path.join(out,name+'-'+t+'.png')});p.press=async(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);p.go=s=>touch?p.tap(s):p.click(s);return p};
 // Nothing may leave the screen, and the card stays clear of the ledge to jump to and of the hiker.
 const fits=async(p,why)=>{const s=await p.evaluate(()=>{const q=document.querySelector('#coach'),r=q.getBoundingClientRect(),a=document.querySelector('#bar').getBoundingClientRect(),k=q.querySelector('button').getBoundingClientRect(),y=[...document.querySelectorAll('#pads button')].map(e=>e.getBoundingClientRect().top),x=(W/2+pos(run.i+1,clock))*S,half=run.levels[run.i+1].w/2*S;
   return {in:r.left>=0&&r.right<=innerWidth&&r.bottom<Math.min(...y),bar:r.top>=a.bottom-1,button:k.right<=r.right&&k.height>=24,wide:q.scrollWidth<=q.clientWidth+1,ledge:Tutorial.ledge()*S-14>r.bottom||x-half>r.right}});assert.deepEqual(s,{in:true,bar:true,button:true,wide:true,ledge:true},why)};
 async function play(p,name,touch,h,fail){
  const seen=[],texts=[];let last='',fell=0,held='';const walk=async k=>{if(k===held)return;if(held)await p.keyboard.up(held);held=k;if(k)await p.keyboard.down(k)};
  for(let end=Date.now()+60000;Date.now()<end;){
   const s=await state(p);if(s.n<0)break;if(s.fly){await p.waitForTimeout(20);continue}
   if(s.id!==last){last=s.id;seen.push(s.id);await p.waitForTimeout(260);const t=(await state(p)).text;texts.push(t);assert(t.length>5&&!/undefined|NaN|\[/.test(t),t);await fits(p,name+' '+s.id);await p.shot(seen.length+'-'+s.id);continue}
   if(fail&&fell<seen.length&&!s.grip){ // one fall in every step: a jump to the wrong side
     fell=seen.length;const hp=s.hp,rope=s.rope;await p.evaluate(()=>{aim={x:-Math.sign(arrival()||1)*190};launch()});await p.waitForFunction(()=>!fly);await p.waitForTimeout(150);const q=await state(p);
     assert.deepEqual([q.i,q.id,q.hp,q.rope],[s.i,s.id,hp,rope],'a practice fall costs nothing');assert(q.note.length>5,'says why');continue}
   if(s.need){if(touch){const k=await p.locator('#pads .coached').boundingBox();assert(k);await p.mouse.move(k.x+k.width/2,k.y+k.height/2);await p.mouse.down();for(let n=0;n<80&&(await state(p)).need;n++)await p.waitForTimeout(16);await p.mouse.up()}else await walk(s.need<0?'ArrowLeft':'ArrowRight');await p.waitForTimeout(16);continue}
   await walk('');
   if(s.wait||s.grip&&Math.abs(s.u)>.35){await p.waitForTimeout(12);continue}
   if(s.id==='aim'){if(touch){await p.evaluate(()=>{const f=(t,x)=>canvas.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,button:0,clientX:x,clientY:innerHeight*.6,bubbles:true}));canvas.setPointerCapture=()=>{};f('pointerdown',(W/2-60)*S);window.f=f});await p.waitForTimeout(350);await p.shot('2-aim-hold');await p.evaluate(()=>{f('pointermove',(W/2+arrival())*S);f('pointerup',(W/2+arrival())*S)})}else{await p.keyboard.press('a');await p.waitForTimeout(250);await p.shot('2-aim-hold');await p.keyboard.press('Space')}}
   else if(touch)await p.press(s.x*s.S,h*.62);else await p.keyboard.press('Space');
   await p.waitForTimeout(90)
  }
  assert.deepEqual(seen,['jump','aim','walk','ring','rock','life'],name);return texts
 }
 async function first(name,w,h,locale,touch){
  const p=await open(name,w,h,locale,touch);await p.go('[data-id=routes]');await p.waitForTimeout(400);
  const texts=await play(p,name,touch,h,true),s=await state(p);assert.equal(s.mode,'play','the climb goes on');assert(s.i>=6&&s.i<=8,'ledge '+s.i);await p.waitForTimeout(500);await p.shot('7-after');
  if(touch)assert(!texts.some(t=>/Space|←|→/.test(t)),texts.join());else assert(texts.some(t=>/Space/.test(t))&&!texts.some(t=>/누른 채|Tap |点一下/.test(t)));
  assert.equal(await p.evaluate(()=>save.tutorial),1);
  // Kept: a new first climb starts without it.
  await p.reload();await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>{delete save.trip;start();return !!run.guide}),false,'only once');
  assert.deepEqual(p.E,[]);console.log('PASS',name,texts.join(' | '));await p.context().close()
 }
 async function others(){
  const p=await open('skip',390,780,'ko-KR',true);await p.go('[data-id=routes]');await p.waitForTimeout(300);
  // An unfinished tutorial goes on where it stopped.
  await p.evaluate(()=>{const g=run.guide;g.n=3;Tutorial.prepare();screens('play')});await p.reload();await p.waitForTimeout(400);await p.go('[data-id=continue]');await p.waitForTimeout(200);assert.equal((await state(p)).id,'ring');
  await p.go('[data-id=tut-skip]');await p.waitForTimeout(200);let s=await state(p);assert.deepEqual([s.mode,s.n],['play',-1]);assert(await p.locator('#foot .tag').count(),'normal hints are back');
  // A drill from Settings leaves the unfinished hike, hearts, acorns and records alone.
  await p.evaluate(()=>{run.i=0;checkpoint('play');save.nuts=77;screens('home')});const keep=()=>p.evaluate(()=>JSON.stringify([save.trip,save.nuts,save.wins,save.losses,save.reach,save.plays,save.supplies]));const before=await keep();
  await p.go('[data-id=settings]');await p.waitForTimeout(200);await p.shot('settings');await p.go('[data-set=tutorial]');await p.waitForTimeout(300);assert.equal((await state(p)).id,'jump');
  await p.go('[data-id=pause]');await p.waitForTimeout(200);await p.shot('pause');assert.equal(await p.locator('[data-id=abandon]').count(),0);await p.go('[data-id=resume]');
  await play(p,'drill',true,780,false);assert.equal(await p.evaluate(()=>mode),'drilled');await p.waitForTimeout(200);await p.shot('drilled');assert.equal(await keep(),before,'a drill changes nothing');
  await p.go('[data-id=tut-again]');await p.waitForTimeout(200);await p.go('[data-id=tut-skip]');assert.equal(await p.evaluate(()=>mode),'home');assert.equal(await keep(),before);
  await p.go('[data-id=continue]');await p.waitForTimeout(200);assert(!await p.evaluate(()=>run.drill||run.guide));
  assert.deepEqual(p.E,[]);console.log('PASS skip, continue, drill');await p.context().close()
 }
 try{await Promise.all([first('ko-phone',412,915,'ko-KR',true),first('en-small',320,568,'en-US',true),first('zh-wide',800,360,'zh-CN',true),first('ko-pc',1280,800,'ko-KR',false),first('en-pc',1920,1080,'en-US',false),others()])}
 catch(e){console.log('ERROR',e.stack.slice(0,900));process.exitCode=1}finally{await b.close();srv.close()}
})();
