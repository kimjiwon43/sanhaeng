// Google ads in the app, with a pretend native side: revive, acorns, every failure, pass owners, privacy row, and no ads on the web.
const {chromium}=require('playwright-core');const ok=(c,m)=>{if(!c)throw Error(m)};
const fake=owned=>{const s=globalThis.stub={result:'paid',shown:[],ready:true,privacy:false};
 globalThis.SanhaengAdMob={ready:()=>s.ready,show(k){s.shown.push(k);setTimeout(()=>AdMob.answer(k,k==='interstitial'?'shown':s.result),30)},privacyNeeded:()=>s.privacy,privacy(){s.shown.push('privacy')}};
 globalThis.SanhaengShop={state:()=>JSON.stringify({owned,price:'₩3,300'}),buy(){},restore(){}}};
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
const open=async(owned,lang)=>{const c=await b.newContext({viewport:{width:360,height:640}}),p=await c.newPage();p.E=[];p.on('pageerror',e=>p.E.push(e.message));if(owned!==null)await p.addInitScript(fake,owned);await p.goto(srv.url+'?qa');await p.evaluate(l=>{Intro.close?.();save.lang=l;save.sound=false;save.introSeen=true;store()},lang);return p};
const tap=(p,id)=>p.click(`[data-id="${id}"]`),mode=p=>p.evaluate(()=>mode);
const spend=p=>p.evaluate(()=>{save.traverse={trips:{},best:{},last:0};Traverse.act('rangeK0');Traverse.act('rangeR0');const a=Traverse.game.a;a.i=30;a.camped={...a.camped,i:24};a.hp=1;a.ropes=0;a.sun=.2;Traverse.pause();Traverse.act('rangeResume')});
const win=p=>p.evaluate(()=>{Ads.clear();const d=save.traverse??={};d.trips={};d.best={};Traverse.act('rangeK0');Traverse.act('rangeR0');Traverse.game.a.i=95;Traverse.pause();Traverse.act('rangeResume');const g=Traverse.game;g.a.hp=3;g.a.ropes=3;return g.a.i});
for(const [owned,lang] of [[false,'ko'],[true,'en']]){const p=await open(owned,lang);
 await spend(p);await p.waitForFunction(()=>mode==='rangeSpent',null,{timeout:9000});
 for(const r of ['skipped','failed','none']){await p.evaluate(r=>stub.result=r,r);await tap(p,'rangeRevive');await p.waitForFunction(()=>!Ads.busy());ok(await mode(p)==='rangeSpent'&&await p.evaluate(()=>Traverse.game.a.hp)===0&&await p.$('.passNote'),r)}
 await p.evaluate(()=>stub.result='paid');await tap(p,'rangeRevive');await p.waitForFunction(()=>mode==='rangePlay');ok(await p.evaluate(()=>Traverse.game.a.hp)===2,'revive');
 // Between trails only for players without the pass.
 await p.evaluate(()=>{const n=Date.now;Date.now=()=>n()+3e5;Ads.won();Ads.won();Ads.won();window.went=0;if(!Ads.between(()=>went++))went++});await p.waitForFunction(()=>went===1);
 ok(await p.evaluate(()=>stub.shown.filter(k=>k==='interstitial').length)===(owned?0:1),'interstitial, owned '+owned);
 await p.evaluate(()=>stub.ready=false);ok(!await p.evaluate(()=>Ads.can()),'no button while nothing is loaded');
 await p.evaluate(()=>{screens('home');Settings.open()});ok(!await p.$('[data-set=adPrivacy]'),'no privacy row');await p.evaluate(()=>{Settings.close();stub.privacy=true;Settings.open()});await p.click('[data-set=adPrivacy]');ok((await p.evaluate(()=>stub.shown)).includes('privacy'),'privacy form');
 const f=await p.evaluate(()=>{const q=document.querySelector('#settings .panel'),r=q.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&q.scrollWidth<=q.clientWidth+1});ok(f,'settings fit');
 ok(!p.E.length,p.E[0]);console.log('PASS app',owned?'owner':'free',lang)}
const p=await open(null,'ko');ok(await p.evaluate(()=>!globalThis.SanhaengAds&&!Ads.can()),'web has none');ok(!p.E.length,p.E[0]);console.log('PASS web');
await b.close();srv.close()})().catch(e=>{console.error('FAIL',e.stack.split('\n').slice(0,4).join('\n'));process.exit(1)});
