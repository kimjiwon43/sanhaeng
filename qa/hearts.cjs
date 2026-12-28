// Hearts: a new player sees the village menu and ten hearts, each play uses one, time and acorns bring them back; hits and falls cost what they say.
process.env.HEARTS=1;const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build68/hearts');fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});let bad=0;
const one=async([w,h,lang])=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>E.push(e.stack));
 await p.goto(srv.url);await p.evaluate(l=>localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,sound:false,lang:l})),lang);await p.reload();await p.waitForTimeout(500);
 const tap=async id=>{await p.waitForSelector(`[data-id="${id}"]`);await p.evaluate(id=>document.querySelector(`[data-id="${id}"]`).click(),id)},mode=()=>p.evaluate(()=>mode),n=()=>p.evaluate(()=>Hearts.sync().n);
 const look=async name=>{const r=await p.evaluate(()=>({t:ui.innerText,out:[...ui.querySelectorAll('button,.tag,.hud')].filter(e=>e.offsetWidth&&!e.closest('.panel')).filter(e=>{const q=e.getBoundingClientRect();return q.left<-1||q.right>innerWidth+1||q.top<-1||q.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2}).map(e=>e.innerText),over:(q=>{for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){const a=q[i].getBoundingClientRect(),b=q[j].getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)return q[i].innerText+' / '+q[j].innerText}return ''})([...ui.querySelectorAll('#bar>*,#foot button,.languages')].filter(e=>e.offsetWidth))}));
  await p.screenshot({path:`${out}/${lang}-${w}-${name}.png`});assert.deepEqual(r.out,[],name+' fits');assert.equal(r.over,'',name+' overlap');if(lang!=='ko')assert(!/[가-힣]/.test(r.t.replace('한국어','')),name+' untranslated '+r.t)};
 // A brand new player: shop, workshop and village are there from the start.
 assert.equal(await p.evaluate(()=>fresh()),true);for(const id of ['town','store','shop','book','daily','rangeHub','hearts'])assert(await p.$(`#ui [data-id=${id}]`),'home '+id);await look('new-home');
 await tap('store');assert.equal(await mode(),'store');await look('store');await tap('shop');assert.equal(await mode(),'shop');await look('workshop');await p.evaluate(()=>screens('home'));
 await tap('rangeHub');await p.evaluate(()=>screens('home'));await tap('lantern');await p.evaluate(()=>screens('home'));assert.equal(await p.evaluate(()=>fresh()),true,'looking around keeps the guided climb');
 // One heart a play; going on with the same hike is free.
 assert.equal(await n(),10);await tap('routes');assert.equal(await mode(),'play');assert.equal(await n(),9);assert.equal(await p.evaluate(()=>topStep()),90);await look('play');
 await p.reload();await p.waitForTimeout(400);assert.equal(await n(),9,'kept');await tap('continue');assert.equal(await n(),9,'resume is free');
 // Struck: health. Fell: rope first, then health.  Once the tutorial, where falls are free, is over.
 await tap('tut-skip');
 const hit=(why,rope)=>p.evaluate(([why,rope])=>{run.i=run.cam=6;run.hp=4;run.rope=rope;run.land=clock;screens('play');miss(why);return [run.hp,run.rope]},[why,rope]);
 for(const w of ['rock','cone','tide'])assert.deepEqual(await hit(w,2),[3,2],w);for(const w of ['','short','slip','fake','slow'])assert.deepEqual(await hit(w,2),[4,1],w||'aim');assert.deepEqual(await hit('',0),[3,0]);
 await p.waitForTimeout(120);await p.screenshot({path:`${out}/${lang}-${w}-hit.png`});assert.equal(await p.evaluate(()=>document.querySelectorAll('.life i:not(.off)').length),3);
 await p.evaluate(()=>{delete save.trip;save.wins=2;save.guided=true;save.nuts=300;screens('home')});await look('home');
 // Empty: nothing starts, wherever the player comes from.
 const empty=()=>p.evaluate(()=>{save.hearts={n:0,at:Date.now()};delete save.trip;save.traverse={trips:{},best:{},last:0}});
 await empty();await p.evaluate(()=>start());assert.equal(await mode(),'hearts');assert(!await p.evaluate(()=>save.trip),'no hike');await look('empty');
 await empty();await p.evaluate(()=>{Traverse.act('rangeK0');Traverse.act('rangeR0')});assert.equal(await mode(),'hearts');assert.equal(await p.evaluate(()=>Object.keys(save.traverse.trips).length),0);
 await empty();await p.evaluate(()=>{save.seorakWins=save.hallaWins=1;save.wins=5;save.tour={n:1,score:9,steps:108,miss:1,hp:2,rope:1};Tour.go()});assert.equal(await mode(),'hearts');assert(await p.evaluate(()=>!!save.tour),'tour waits');await p.evaluate(()=>{delete save.tour});
 // Time: five minutes each, never past ten, and a clock set back gives nothing.
 const after=(n,min)=>p.evaluate(([n,min])=>{save.hearts={n,at:Date.now()-min*60e3-500};return Hearts.sync().n},[n,min]);
 assert.equal(await after(0,4.9),0);assert.equal(await after(0,5),1);assert.equal(await after(3,17),6);assert.equal(await after(8,600),10);assert.equal(await after(14,60),14);assert.equal(await after(2,-90),2);
 await p.evaluate(()=>{save.hearts={n:0,at:Date.now()-5*60e3+1500};screens('hearts')});await p.waitForFunction(()=>save.hearts.n===1&&ui.querySelector('[data-id=routes]'),null,{timeout:6000});
 // Acorns buy hearts, only with enough of them.
 await p.evaluate(()=>{save.nuts=290;screens('hearts')});await tap('heart-5');assert.deepEqual(await p.evaluate(()=>[save.nuts,save.hearts.n]),[60,6]);await tap('heart-1');assert.deepEqual(await p.evaluate(()=>[save.nuts,save.hearts.n]),[10,7]);
 assert(await p.evaluate(()=>['heart-1','heart-5'].every(i=>ui.querySelector(`[data-id=${i}]`).disabled)),'cannot afford');assert.equal(new Set(await p.evaluate(()=>['heart-1','heart-5'].map(i=>ui.querySelector(`[data-id=${i}]`).offsetHeight))).size,1,'prices stay on one line');await look('hearts');
 await p.evaluate(()=>{const q=save.hearts.n;Traverse.act('rangeK0');Traverse.act('rangeR0');if(save.hearts.n!==q-1)throw Error('range costs one');screens('home');Traverse.act('rangeK0');Traverse.act('rangeResume');if(save.hearts.n!==q-1)throw Error('range resume')});
 // Zones and length of every mountain.
 const tops=await p.evaluate(()=>{delete save.traverse;const o=[];for(let k=0;k<5;k++){delete save.trip;save.hearts={n:9,at:Date.now()};start(false,false,k===1,k===2,k===3,k===4);run.route='forest';generate(13,24);generate(25,topStep());o.push([topStep(),ledges(k),new Set([...Array(topStep()+1).keys()].map(zone)).size])}return o});
 for(const [a,b2,z] of tops){assert.equal(a,b2);assert(z>=7,'zones '+z)}assert.deepEqual(tops.map(t=>t[0]),[144,150,153,156,147]);
 assert.deepEqual(E,[]);console.log('PASS',w+'x'+h,lang);await c.close()};
// In the app: an ad brings three hearts, every failure brings none, the daily limit holds, and the pass ends the limit for good.
const native=()=>{const s=globalThis.stub={result:'paid',shown:0,ready:true};globalThis.SanhaengAdMob={ready:()=>s.ready,show(k){s.shown++;setTimeout(()=>AdMob.answer(k,s.result),30)},privacyNeeded:()=>false,privacy(){}};
 globalThis.SanhaengShop={state:()=>JSON.stringify({owned:false,price:'₩3,300'}),buy(){},restore(){}}};
const app=async([w,h,lang])=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>E.push(e.stack));await p.addInitScript(native);
 await p.goto(srv.url);await p.evaluate(l=>localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,sound:false,lang:l,wins:3,guided:true,plays:1,nuts:20})),lang);await p.reload();await p.waitForTimeout(500);
 const set=n=>p.evaluate(n=>{save.hearts={n,at:Date.now()};screens('hearts')},n),n=()=>p.evaluate(()=>save.hearts.n),has=id=>p.evaluate(id=>!!ui.querySelector(`[data-id="${id}"]`),id),tap=id=>p.click(`#ui [data-id="${id}"]`);
 const look=async name=>{await p.waitForTimeout(450);const r=await p.evaluate(()=>{const q=ui.querySelector('.panel'),z=q.getBoundingClientRect();return {t:ui.innerText,fit:z.left>=0&&z.right<=innerWidth&&z.top>=0&&z.bottom<=innerHeight+1&&q.scrollWidth<=q.clientWidth+1&&(mode==='rangePass'||q.scrollHeight<=q.clientHeight+1)}});await p.screenshot({path:`${out}/${lang}-${w}-${name}.png`});assert(r.fit,name+' fits');if(lang!=='ko')assert(!/[가-힣]/.test(r.t),name+' untranslated '+r.t)};
 await set(0);assert(!await has('ad-heart'),'no offer in the first plays');await p.evaluate(()=>save.plays=9);await set(0);assert(await has('ad-heart'));await look('app-empty');
 for(const r of ['skipped','failed','none']){await p.evaluate(r=>stub.result=r,r);await tap('ad-heart');await p.waitForFunction(()=>!Ads.busy());assert.equal(await n(),0,r);assert(await p.$('.passNote'),r)}
 await p.evaluate(()=>stub.result='paid');await tap('ad-heart');await p.waitForFunction(()=>!Ads.busy()&&save.hearts.n===3);assert.equal(await p.evaluate(()=>save.gifts.n),1);
 await set(8);assert(!await has('ad-heart'),'would not fit');await p.evaluate(()=>{save.gifts.n=6});await set(0);assert(!await has('ad-heart'),'six a day');await p.evaluate(()=>{save.gifts.n=0;stub.ready=false});await set(0);assert(!await has('ad-heart'),'nothing loaded');
 await p.evaluate(()=>{stub.ready=true;save.offers=false});await set(0);assert(!await has('ad-heart'),'offers off');
 // The way to the pass, and what it gives.
 await tap('rangePass');assert.equal(await p.evaluate(()=>mode),'rangePass');await look('app-pass');await p.evaluate(()=>Pass.update({owned:true,price:'₩3,300',note:''}));
 await set(0);assert(await p.evaluate(()=>ui.innerText.includes('∞')&&!ui.querySelector('[data-id^=heart-],[data-id=ad-heart],[data-id=rangePass]')));await look('app-owner');
 await p.evaluate(()=>{delete save.trip;start()});assert.equal(await p.evaluate(()=>mode),'play');assert.equal(await n(),0,'owner spends none');assert(!await p.evaluate(()=>/owned|∞/.test(JSON.stringify(save))));
 await p.evaluate(()=>{delete save.trip;Pass.update({owned:false,note:''});start()});assert.equal(await p.evaluate(()=>mode),'hearts','a refund brings the limit back');
 assert.deepEqual(E,[]);console.log('PASS app',w+'x'+h,lang);await c.close()};
for(const r of [...await Promise.allSettled([[360,640,'ko'],[320,568,'en'],[844,390,'zh']].map(one)),...await Promise.allSettled([[360,640,'ko'],[320,568,'en'],[844,390,'zh']].map(app))])if(r.status==='rejected'){bad=1;console.log('FAIL',r.reason.message.slice(0,700))}
await b.close();srv.close();process.exitCode=bad})();
