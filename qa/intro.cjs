// Opening film and title screen, first visit to replay. node qa/intro.cjs [outdir] [url]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build57/intro');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};setTimeout(()=>stop('timeout'),58000).unref();
(async()=>{
 const srv=process.argv[3]?{url:process.argv[3],close(){}}:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 const errors=[];
 async function open(w,h,extra={}){
  const x=await b.newContext({viewport:{width:w,height:h},locale:'ko-KR',...extra}),p=await x.newPage();p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.stack));return [p,n=>p.screenshot({path:path.join(out,n+'.png')})]
 }
 async function first(name,w,h,extra,how){
  const [p,shot]=await open(w,h,extra);
  await p.goto(srv.url);await p.waitForSelector('#intro video');
  // Until the film moves, nothing of the player may show: Android would draw its own play icon there.
  const early=await p.evaluate(()=>{const v=document.querySelector('#intro video'),r=v.closest('#intro'),on=r.classList.contains('rolling');r.classList.remove('rolling');const bare=getComputedStyle(v).opacity;r.classList.toggle('rolling',on);return {poster:v.poster,bare}});
  assert(early.poster.startsWith('data:image/gif')&&early.bare==='0',JSON.stringify(early));
  await p.waitForFunction(()=>document.querySelector('#intro video').currentTime>1.2);
  const v=await p.evaluate(()=>{const v=document.querySelector('#intro video'),r=document.querySelector('#intro button').getBoundingClientRect();return {muted:v.muted,w:v.videoWidth,h:v.videoHeight,d:v.duration,right:r.right,bottom:r.bottom}});
  assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('#intro video')).opacity),'1','film shows');
  assert(v.w===720&&v.h===1280&&v.d>14&&v.right<=w&&v.bottom<=h,JSON.stringify(v));await shot(name+'-film');
  if(how==='end'){await p.waitForFunction(()=>!Intro.active(),null,{timeout:26000})}
  else if(how==='tap'){assert(v.muted,'autoplay starts muted');await p.mouse.click(w/2,h/2);await p.waitForFunction(()=>!document.querySelector('#intro video').muted);await p.click('#intro button')}
  else await p.keyboard.press('Space');
  await p.waitForFunction(()=>!document.querySelector('#intro'));
  assert(await p.evaluate(()=>mode==='home'&&save.introSeen),'home after the film');
  await p.waitForTimeout(2600);await shot(name+'-home');
  const hit=await p.evaluate(()=>{const o=[...ui.querySelectorAll('button,.tag,.hud')].map(e=>[e.textContent.trim(),e.getBoundingClientRect()]).filter(([,r])=>r.width);const bad=[];
   for(let i=0;i<o.length;i++){const [t,r]=o[i];if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)bad.push(t+' off screen');for(let j=0;j<i;j++){const [u,q]=o[j];if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>2&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>2)bad.push(t+' over '+u)}}return bad});
  assert.deepEqual(hit,[],name);
  await p.reload();await p.waitForTimeout(500);assert(!await p.evaluate(()=>Intro.active()),'plays only once');
  await p.click('[data-id=settings]');await p.waitForSelector('#settings .panel');await shot(name+'-settings');
  const box=await p.evaluate(()=>{const r=document.querySelector('#settings .panel').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth});assert(box,'settings fit '+name);
  await p.click('[data-set=intro]');await p.waitForFunction(()=>document.querySelector('#intro video')?.currentTime>.3);
  await p.evaluate(()=>gameBack());assert(!await p.evaluate(()=>Intro.active()),'back closes it');
  await p.waitForFunction(()=>!document.querySelector('#intro'));
  // A new player goes straight to the first climb; the peak list comes after the first summit.
  await p.click('[data-id=routes]');await p.waitForFunction(()=>mode==='play'&&run.first);
  await p.evaluate(()=>{delete save.trip;save.wins=1;save.guided=true;screens('home')});
  await p.click('[data-id=routes]');await p.waitForTimeout(500);await shot(name+'-peaks');
  assert.equal(await p.locator('.panorama canvas').count(),5);
  await p.click('[data-id=start]');await p.waitForFunction(()=>mode==='play'&&!run.first);await p.waitForTimeout(1200);await shot(name+'-hike');
  console.log('PASS',name,how);await p.close()
 }
 // A broken or missing film must never block the game.
 async function broken(){
  const [p]=await open(390,780);await p.route('**/intro.mp4*',r=>r.abort());
  await p.goto(srv.url);await p.waitForFunction(()=>!document.querySelector('#intro')&&mode==='home');console.log('PASS missing film');await p.close()
 }
 async function langs(){
  for(const lang of ['en','zh']){const [p,shot]=await open(360,640);await p.goto(srv.url+'?qa');await p.waitForTimeout(400);await p.click('[data-id=lang-'+lang+']');await p.waitForTimeout(1200);await shot('home-'+lang);await p.close()}
 }
 try{
  await Promise.all([first('phone',390,780,{hasTouch:true,isMobile:true},'tap'),first('small',360,640,{},'key'),first('wide',1100,620,{},'end'),first('desk',1600,900,{},'key'),first('tablet',768,700,{},'key'),first('flat',780,390,{},'key'),broken(),langs()]);
  assert.deepEqual(errors,[]);console.log('PASS intro')
 }catch(e){stop(e.stack)}finally{await b.close();srv.close()}
})();
