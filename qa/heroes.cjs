// Choosing a hiker: every size, all four looks, every outfit, saved between visits. node qa/heroes.cjs [outdir] [url]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build49/heroes');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};setTimeout(()=>stop('timeout'),70000).unref();
const hit=()=>{const v=[...document.querySelectorAll('#ui button,#ui .tag')].map(e=>[e.dataset.id||e.className,e.id==='heroBubble'?[e.getBoundingClientRect(),e.firstChild.getBoundingClientRect()]:[e.getBoundingClientRect()]]),bad=[];
 for(const [n,a] of v)for(const r of a){if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)bad.push(n+' off screen');
  for(const [m,b] of v)if(m!==n)for(const q of b)if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>2&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>2)bad.push(n+' x '+m)}return bad};
(async()=>{const srv=process.argv[3]?{url:process.argv[3],close(){}}:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 const visit=async(name,w,h,locale,pick)=>{
  const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<900||h<500,locale}),p=await x.newPage(),errors=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack));
  const shot=t=>p.screenshot({path:path.join(out,name+'-'+t+'.png')});
  await p.goto(srv.url);await p.waitForTimeout(500);await p.tap('#intro button');await p.waitForTimeout(1300);await shot('first');
  assert.deepEqual(await p.evaluate(hit),[],name+' first home');assert.equal(await p.evaluate(()=>Heroes.current().id),'maple','the original stays default');
  await p.tap('#heroBubble');await p.waitForSelector('.heroGrid');await p.tap('[data-id=hero-'+pick+']');await p.waitForTimeout(350);await shot('pick');
  const fit=await p.evaluate(()=>{const r=ui.querySelector('.panel').getBoundingClientRect(),q=ui.querySelector('.panel');return [r.top>=0,r.bottom<=innerHeight,r.left>=0,r.right<=innerWidth,q.scrollHeight<=q.clientHeight+1]});assert(fit.every(Boolean),name+' picker '+fit);
  await p.tap('[data-id=home]');await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>mode),'home');
  await p.tap('[data-id=routes]');await p.waitForFunction(()=>mode==='play');await p.touchscreen.tap(w/2,h*.5);await p.waitForTimeout(250);await shot('jump');
  await p.reload();await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>Heroes.current().id),pick,'kept after closing');
  await p.evaluate(()=>{delete save.trip;save.wins=12;save.nuts=1234;save.guided=true;save.pet='hare';screens('home')});await p.waitForTimeout(300);await shot('home');
  assert.deepEqual(await p.evaluate(hit),[],name+' full home');
  await p.tap('#heroBubble');await p.waitForSelector('.heroGrid');await p.evaluate(()=>gameBack());assert.equal(await p.evaluate(()=>mode),'home','back button');
  await p.evaluate(()=>{save.hero='nobody'});assert.equal(await p.evaluate(()=>Heroes.current().id),'maple','unknown falls back');
  assert.deepEqual(errors,[]);console.log('PASS',name,pick);await x.close()};
 const sheet=async()=>{const p=await b.newPage({viewport:{width:1360,height:900}});await p.goto(srv.url+'?qa');await p.waitForTimeout(400);
  const same=await p.evaluate(()=>{const v=document.createElement('canvas');v.width=1360;v.height=900;v.style.cssText='position:fixed;inset:0;z-index:99';document.body.append(v);const g=v.getContext('2d');g.fillStyle='#4f9fb5';g.fillRect(0,0,1360,900);
   const poses=['idle','aim','jump','land','glide','run','cheer','hurt'];const px=new Set();
   Heroes.list.forEach((h,i)=>{poses.forEach((q,j)=>TrailSquirrel.draw(g,60+j*85,105+i*110,76,q,.2,[],{phase:.4,hero:h}));
    TrailSquirrel.draw(g,740,105+i*110,76,'idle',2.6,[],{hero:h});
    Outfit.items.forEach((o,j)=>TrailSquirrel.draw(g,50+j*88,545+i*105,76,'idle',.2,[o.id],{hero:h}));
    ['cap','star','snow','hawk','crown'].forEach((o,j)=>TrailSquirrel.draw(g,850+j*105,105+i*110,88,'idle',.2,[o,'moss','jade'],{hero:h}));
    px.add([...g.getImageData(10,20+i*110,90,90).data].join())});return px.size});
  assert.equal(same,4,'four different looks');await p.screenshot({path:path.join(out,'sheet.png')});console.log('PASS looks');await p.close()};
 try{await Promise.all([sheet(),visit('phone',412,915,'ko-KR','chestnut'),visit('small',360,640,'en-US','stripe'),visit('tiny',320,568,'ko-KR','ink'),visit('low',568,320,'en-US','chestnut'),visit('flat',800,360,'zh-CN','ink'),visit('tablet',820,1180,'en-US','maple'),visit('desk',1280,720,'ko-KR','stripe')])}
 catch(e){stop(e.stack)}finally{await b.close();srv.close()}})();
