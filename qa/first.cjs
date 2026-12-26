// A new owner's first climb, touch only, from launch to the first summit. node qa/first.cjs [outdir] [url]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const QA=require('./steer.cjs');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build57/first');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};setTimeout(()=>stop('timeout'),300000).unref();
(async()=>{
 const srv=process.argv[3]?{url:process.argv[3],close(){}}:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 async function climb(name,w,h,locale,lang){
  const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale}),p=await x.newPage(),errors=[];p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.stack));let n=0;const shot=t=>p.screenshot({path:path.join(out,name+'-'+String(n++).padStart(2,'0')+'-'+t+'.png')});
  await p.addInitScript(()=>{window.buzzes=0;Navigator.prototype.vibrate=()=>{window.buzzes++;return true}});
  await p.goto(srv.url);await p.waitForTimeout(700);await p.tap('#intro button');await p.waitForTimeout(1500);await shot('home');
  assert.equal(await p.evaluate(()=>save.lang),lang,'language follows the phone');
  assert.equal(await p.locator('#foot button.gold').count(),1,'one clear button');for(const id of ['town','store','shop'])assert.equal(await p.locator('#foot [data-id='+id+']').count(),1,'open from the start '+id);await p.tap('[data-id=routes]');
  await p.evaluate(QA.steer);let held=0;const go=async k=>{if(k===held)return;if(held)await p.keyboard.up(held<0?'ArrowLeft':'ArrowRight');held=k;if(k)await p.keyboard.down(k<0?'ArrowLeft':'ArrowRight')};
  const tips=[],modes=[];let last=-1,end=Date.now()+190000;
  while(Date.now()<end){
   const s=await p.evaluate(()=>({mode,i:run.i,fly:!!fly,grip:mode==='play'&&!fly&&grip(),u:mode==='play'&&!fly?tension():0,x:mode==='play'&&!fly?clamp(arrival()-drift(),-190,190):0,W,tip:document.querySelector('#foot')?.innerText,wait:mode==='play'&&!fly&&Hazard.danger(),steer:mode==='play'&&!fly?steer():0}));
   await go(s.steer);
   if(s.mode==='win'||s.mode==='lost')break;
   if(s.mode!=='play'){modes.push(s.mode);await p.waitForTimeout(250);await shot(s.mode);await p.tap('#ui .gold');await p.waitForTimeout(150);continue}
   if(s.fly||s.wait||s.steer||s.grip&&Math.abs(s.u)>.4){await p.waitForTimeout(16);continue}
   if(s.i!==last){last=s.i;tips.push(s.tip);if(s.i<7||s.i%9===0)await shot('step'+s.i)}
   await p.touchscreen.tap(w/2+s.x*(await p.evaluate(()=>S)),h*.55);await p.waitForTimeout(120)
  }
  const win=await p.evaluate(()=>({mode,t:ui.innerText,first:run.first,top:topStep(),miss:run.misses,ropes:run.rope,buzzes,min:clock/60}));
  assert.equal(win.mode,'win');assert(win.first&&win.top===90);assert(!/undefined|NaN/.test(win.t));assert(win.buzzes>=90,'vibration '+win.buzzes);
  assert.deepEqual([...new Set(modes)],['path','power','rest'],'no puzzle in the first climb');assert(win.ropes<=5,'ropes '+win.ropes);
  assert(!tips.some(t=>/ \/ [EF]\b|스페이스|Space|[空]格/.test(t)),'no keyboard hints on a phone: '+tips.join('|'));
  await p.waitForTimeout(1500);await shot('win');
  await p.evaluate(()=>screens('home'));await p.waitForTimeout(900);assert(await p.locator('#foot button').count()>=5,'more opens after the summit');await shot('open');
  assert.deepEqual(errors,[]);console.log('PASS first climb',name,lang,'misses',win.miss,'minutes',win.min.toFixed(2),'\n  '+[...new Set(tips)].slice(0,12).join('\n  '));await x.close()
 }
 try{await Promise.all([climb('ko',412,915,'ko-KR','ko'),climb('en',360,640,'en-US','en'),climb('zh',800,360,'zh-CN','zh')])}
 catch(e){stop(e.stack)}finally{await b.close();srv.close()}
})();
