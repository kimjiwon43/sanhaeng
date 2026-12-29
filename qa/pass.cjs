// Trails 4-10 of the five ranges: locked, short of acorns, opened for good, old records, transfer, and no money anywhere.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');const ok=(c,m)=>{if(!c)throw Error(m)};
(async()=>{
const root=path.join(__dirname,'..');
for(const f of ['android/build.gradle','android/src/main/java/com/kimjiwon43/sanhaeng2/GameActivity.java',...fs.readdirSync(root+'/sanhaeng2').filter(f=>/\.js$/.test(f)).map(f=>'sanhaeng2/'+f)])ok(!/billing|SanhaengShop|full_pass|₩/i.test(fs.readFileSync(path.join(root,f),'utf8')),'money in '+f);
const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
await Promise.all([[390,780,'ko'],[320,568,'en'],[844,390,'zh']].map(async([w,h,l])=>{
 const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto(srv.url);await p.evaluate(l=>{const best={};for(let k=0;k<5;k++)for(let r=0;r<3;r++)best[k*10+r]={score:9000,medal:0,time:200,rank:1};best[43]=best[42];localStorage.setItem('san2.bukhan.1',JSON.stringify({lang:l,sound:false,introSeen:true,nuts:79,traverse:{trips:{},best,last:0}}))},l);await p.reload();await p.waitForFunction(()=>typeof frame==='function');
 const mode=()=>p.evaluate(()=>mode),tap=id=>p.click(`[data-id="${id}"]`),nuts=()=>p.evaluate(()=>save.nuts);
 for(let k=0;k<4;k++){await p.evaluate(k=>Traverse.act('rangeK'+k),k);ok(await p.evaluate(()=>[...document.querySelectorAll('.rgTrails button')].filter(b=>b.textContent.includes('🔒')).length)===7,'seven locks');await tap('rangeR3');ok(await mode()==='rangePass','gate '+k);ok(!await p.evaluate(k=>save.traverse.trips[k],k),'no trip')}
 ok(await p.evaluate(()=>document.querySelector('[data-id=rangeOpen]').disabled),'one acorn short');await p.evaluate(()=>Traverse.act('rangeOpen'));ok(await nuts()===79&&await mode()==='rangePass','nothing taken');
 ok(!await p.evaluate(()=>{const q=document.querySelector('.panel'),r=q.getBoundingClientRect();return [r.left<0,r.right>innerWidth,r.top<0,r.bottom>innerHeight,q.scrollWidth>q.clientWidth+1].some(Boolean)}),'panel fits');
 ok(l==='ko'||!/[가-힣]/.test(await p.evaluate(()=>ui.innerText)),'translated');
 await p.evaluate(()=>gameBack());ok(await mode()==='rangeList','back');
 await p.evaluate(()=>{save.nuts=200;Traverse.act('rangeK3')});await tap('rangeR3');await tap('rangeOpen');ok(await mode()==='rangePlay'&&await nuts()===120,'opened and started');
 await p.evaluate(()=>{save.traverse.trips={};store()});await p.reload();await p.waitForFunction(()=>typeof frame==='function');await p.evaluate(()=>{Traverse.act('rangeK3');Traverse.act('rangeR3')});ok(await mode()==='rangePlay'&&await nuts()===120,'stays open, paid once');
 ok(await p.evaluate(()=>[Pass.locked(3,4),Pass.locked(2,3),Pass.locked(4,3)].join())==='true,true,false','others shut, an old record stays open');
 ok(await p.evaluate(async()=>{const d=await Transfer.decode(await Transfer.encode());return d.save.trails.join()==='33'}),'travels with the progress');
 for(const bad of ['x',[50],[1.5],{a:1}])ok(await p.evaluate(b=>{try{checkProfile({...save,trails:b});return false}catch{return true}},bad),'bad list refused');
 await p.evaluate(()=>{screens('home');Settings.open()});ok(!await p.$('[data-set=pass]'),'no shop row');ok(!E.length,E[0]);await c.close();console.log('PASS',w+'x'+h,l)}));
await b.close();srv.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)})
