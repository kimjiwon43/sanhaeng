// Progress moves between two separate devices by code and by file; bad codes change nothing. node qa/transfer.cjs [outdir] [url]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build50/transfer');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};setTimeout(()=>stop('timeout'),60000).unref();
(async()=>{const srv=process.argv[3]?{url:process.argv[3],close(){}}:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'}),errors=[];
 const device=async(w,h,seed,locale='ko-KR')=>{const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale,permissions:srv.url.startsWith('https')||srv.url.includes('127.0.0.1')?['clipboard-read','clipboard-write']:[]}),p=await x.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(s=>{if(!localStorage.getItem('san2.bukhan.1'))localStorage.setItem('san2.bukhan.1',s)},JSON.stringify({introSeen:true,...seed}));await p.goto(srv.url);await p.waitForTimeout(500);return p};
 const move=async p=>{await p.tap('[data-id=settings]');await p.tap('[data-set=move]');await p.waitForSelector('.mover')};
 const fit=async(p,n)=>{const r=await p.evaluate(()=>{const e=document.querySelector('.mover').getBoundingClientRect();return e.top>=0&&e.bottom<=innerHeight&&e.left>=0&&e.right<=innerWidth});assert(r,'fits '+n);await p.screenshot({path:path.join(out,n+'.png')})};
 try{
  const old=await device(412,915,{wins:12,guided:true,nuts:777,wood:9,hero:'ink',steepWins:3,seorakWins:4,ridges:{0:6},outfit:{made:{cap:true},wear:['cap'],stars:12,friends:3,rings:2}});
  // A hike in progress travels too.
  await old.evaluate(()=>{start();run.route='forest';run.i=run.cam=7;run.land=clock;screens('pause');screens('home')});
  const trip=await old.evaluate(()=>save.trip.run.i);
  await move(old);await fit(old,'menu');await old.tap('[data-move=make]');await old.waitForSelector('.mover textarea');const code=await old.inputValue('.mover textarea');await fit(old,'code');
  await old.tap('[data-move=copy]');await old.waitForFunction(()=>/복사/.test(document.querySelector('.mover [role=status]').textContent));assert.equal(await old.evaluate(()=>navigator.clipboard.readText()),code);
  const [dl]=await Promise.all([old.waitForEvent('download'),old.tap('[data-move=file]')]);const file=path.join(out,'save.txt');await dl.saveAs(file);assert.equal(fs.readFileSync(file,'utf8'),code);
  console.log('PASS export',code.length,'characters');
  const fresh=await device(360,640,{wins:1,guided:true,nuts:5,mix:{music:.3,sfx:.4}},'en-US');await move(fresh);await fresh.tap('[data-move=load]');await fit(fresh,'paste');
  const before=await fresh.evaluate(()=>localStorage.getItem('san2.bukhan.1'));
  const evil=await fresh.evaluate(async()=>{const pack=async o=>{const s=new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('gzip'));const u=new Uint8Array(await new Response(s).arrayBuffer());return 'SANHAENG2-'+btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
   return [await pack({v:1,save:{wins:3,records:['<img src=x onerror=alert(1)>']}}),await pack({v:1,save:{wins:'many'}}),await pack({v:9,save:{wins:3}}),await pack({v:1,save:{wins:3,trip:{mode:'play',clock:1,run:{i:4,levels:[]}}}}),await pack({v:1,save:[1]})]});
  for(const bad of ['','hello',code.slice(0,-40),code.slice(0,200)+(code[200]==='A'?'B':'A')+code.slice(201),...evil]){
   await fresh.fill('.mover textarea',bad);await fresh.tap('[data-move=check]');await fresh.waitForFunction(()=>document.querySelector('.mover [role=status]')?.textContent.length>5);assert.equal(await fresh.evaluate(()=>localStorage.getItem('san2.bukhan.1')),before,'unchanged')}
  await fit(fresh,'bad');console.log('PASS 9 bad codes refused');
  // Messengers add text and line breaks around a code.
  await fresh.fill('.mover textarea','my save:\n'+code.replace(/(.{70})/g,'$1\n')+'\n');await fresh.tap('[data-move=check]');await fresh.waitForSelector('[data-move=apply]');await fit(fresh,'sure');
  await Promise.all([fresh.waitForNavigation(),fresh.tap('[data-move=apply]')]);await fresh.waitForTimeout(700);
  const got=await fresh.evaluate(()=>({mode,wins:save.wins,nuts:save.nuts,hero:save.hero,lang:save.lang,mix:save.mix,steep:save.steepWins,cap:save.outfit.made.cap,trip:save.trip.run.i}));
  assert.deepEqual(got,{mode:'home',wins:12,nuts:777,hero:'ink',lang:'en',mix:{music:.3,sfx:.4},steep:3,cap:true,trip});await fresh.screenshot({path:path.join(out,'moved.png')});
  await fresh.tap('[data-id=continue]');await fresh.waitForFunction(()=>mode==='play'||mode==='pause');await fresh.evaluate(()=>screens('home'));console.log('PASS import, device settings kept, hike resumes');
  await move(fresh);await fresh.tap('[data-move=undo]');await fit(fresh,'undo');await Promise.all([fresh.waitForNavigation(),fresh.tap('[data-move=revert]')]);await fresh.waitForTimeout(500);
  assert.deepEqual(await fresh.evaluate(()=>[save.wins,save.nuts]),[1,5]);console.log('PASS undo');
  const flat=await device(800,360,{},'zh-CN');await move(flat);await fit(flat,'flat');await flat.tap('[data-move=load]');await flat.setInputFiles('.moveFile input',file);await flat.waitForSelector('[data-move=apply]');await fit(flat,'flat-sure');
  await flat.tap('[data-move=back]');await flat.tap('[data-move=back]');await flat.waitForSelector('[data-set=close]');await flat.tap('[data-set=close]');assert.equal(await flat.locator('#settings').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS file, back')
 }catch(e){stop(e.stack)}finally{await b.close();srv.close()}})();
