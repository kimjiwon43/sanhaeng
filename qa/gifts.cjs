// Ad gifts on an ordinary hike: calm first plays, backpack every three hikes, one rescue past halfway, acorns twice, daily limit, the off switch, pass owners, and none without ads. node qa/gifts.cjs [picture folder]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build64/gifts');fs.mkdirSync(out,{recursive:true});
const fake=owned=>{const s=globalThis.stub={result:'paid',shown:0,ready:true,hold:false};
 globalThis.SanhaengAdMob={ready:k=>k==='rewarded'&&s.ready,show(){s.shown++;s.go=()=>AdMob.answer('rewarded',s.result);if(!s.hold)setTimeout(s.go,30)},privacyNeeded:()=>false,privacy(){}};
 globalThis.SanhaengShop={state:()=>JSON.stringify({owned,price:'₩1,100'}),buy(){},restore(){}}};
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});let bad=0;
const one=async([w,h,lang])=>{const all=[];
 const open=async(owned,start={})=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();p.setDefaultTimeout(8000);p.E=[];p.on('pageerror',e=>p.E.push(e.stack));all.push(p);if(owned!==null)await p.addInitScript(fake,owned);await p.goto(srv.url);
  await p.evaluate(x=>localStorage.setItem('san2.bukhan.1',JSON.stringify(x)),{introSeen:true,guided:true,sound:false,lang,...start});await p.reload();await p.waitForFunction(()=>typeof Ads!=='undefined'&&typeof frame==='function');return p};
 const mode=p=>p.evaluate(()=>mode),has=(p,id)=>p.locator(`[data-id="${id}"]`).count(),tap=(p,id)=>p.locator(`[data-id="${id}"]`).click(),idle=p=>p.waitForFunction(()=>!Ads.busy()),shot=async(p,n)=>{await p.waitForTimeout(450);await p.screenshot({path:`${out}/${lang}-${w}-${n}.png`})};
 const words=async p=>{const t=await p.evaluate(()=>ui.innerText);assert(!/undefined|NaN/.test(t),t);if(lang!=='ko')assert(!/[가-힣]/.test(t),'untranslated '+t);assert(await p.evaluate(()=>{const e=ui.querySelector('.panel'),r=e.getBoundingClientRect();return e.scrollWidth<=e.clientWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&[...e.querySelectorAll('button')].every(q=>q.scrollWidth<=q.clientWidth+1&&q.getBoundingClientRect().right<=innerWidth)}),'fits')};
 // Puts the hike on a ledge with the free chance used and one heart left, then lets the game's own fall code run.
 const hike=(p,k=0)=>p.evaluate(k=>{start(false,false,k===1,k===2,k===3,k===4);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep())},k);
 const fall=(p,i,o={})=>p.evaluate(([i,o])=>{Object.assign(run,{i,cam:i,camped:true,hp:1,rope:0,...o});screens('play');miss('rock');return mode},[i,o]);
 const win=p=>p.evaluate(()=>{run.i=run.cam=topStep();finish(true)});
 // A new player's first three plays never mention an ad; the backpack waits after the third.
 let p=await open(false,{wins:1,plays:0});
 for(let n=0;n<3;n++){await p.evaluate(()=>screens('routes'));assert.equal(await has(p,'ad-pack'),0,'calm menu '+n);await hike(p);assert.equal(await fall(p,70),'lost','calm fall '+n);await hike(p);await p.evaluate(()=>{save.plays--;save.keeper.left++});await win(p);assert.equal(await has(p,'ad-nuts'),0,'calm summit '+n)
  await p.evaluate(()=>{save.keeper={left:3-Math.min(3,save.plays),on:save.plays>=3}})}
 await p.evaluate(()=>screens('routes'));await words(p);assert.equal(await has(p,'ad-pack'),1,'backpack');await p.locator('[data-id=ad-pack]').scrollIntoViewIfNeeded();await shot(p,'pack');
 // Failures pay nothing and say why.
 for(const r of ['skipped','none','failed']){await p.evaluate(r=>stub.result=r,r);await tap(p,'ad-pack');await idle(p);assert.equal(await p.locator('.passNote').count(),1,r)
  assert.equal(await p.evaluate(()=>!!save.keeper.held),false,r);assert.equal(await has(p,'ad-pack'),1,'can try again')}
 await p.evaluate(()=>stub.result='paid');await tap(p,'ad-pack');await idle(p);assert.equal(await p.evaluate(()=>save.keeper.held),true);assert.equal(await has(p,'ad-pack'),0);await words(p);await p.locator('.passNote').scrollIntoViewIfNeeded();await shot(p,'packed');
 // It survives a restart, joins the next hike once, and comes back after three more.
 const base=await p.evaluate(()=>{const k=save.keeper;save.keeper={left:9};const l=save.losses,q=save.heat;start();const v=[run.hp,run.rope];delete save.trip;save.losses=l;save.heat=q;save.keeper=k;store();return v});
 await p.reload();await p.waitForFunction(()=>typeof frame==='function');await p.evaluate(()=>{screens('routes')});await tap(p,'start');assert.deepEqual(await p.evaluate(()=>[run.hp,run.rope]),[base[0]+1,base[1]+1],'one heart, one rope');assert.deepEqual(await p.evaluate(()=>save.keeper),{left:3});
 for(let n=0;n<3;n++){if(n)await hike(p);assert.equal(await p.evaluate(()=>!!run.packed),n===0);await win(p)}await p.evaluate(()=>screens('routes'));assert.equal(await has(p,'ad-pack'),1,'back after three');
 // Leaving without it is a no: five plays of silence. The retry button never saw it, so it is not a no.
 await tap(p,'start');assert.deepEqual(await p.evaluate(()=>save.keeper),{left:5});await win(p);await p.evaluate(()=>{save.keeper={left:0,on:true}});await tap(p,'retry');assert.equal(await p.evaluate(()=>save.keeper.on),true,'unseen stays');
 // The rescue: only past halfway, only after the free chance, once a hike, never on the steep, daily or first hike.
 await p.evaluate(()=>{delete save.gifts});await hike(p);const top=await p.evaluate(()=>topStep());
 assert.equal(await fall(p,Math.ceil(top/2)-1),'lost','below halfway');
 await hike(p);assert.equal(await fall(p,60,{camped:false}),'play','the free chance comes first');assert.equal(await p.evaluate(()=>run.i),60);
 for(const o of [{steep:true},{day:1},{first:true},{saved:1}]){await hike(p);assert.equal(await fall(p,70,o),'lost',JSON.stringify(o))}
 await hike(p);assert.equal(await fall(p,70),'spent');await words(p);assert(await p.evaluate(()=>{const b=[...ui.querySelectorAll('.panel>button')].map(e=>e.dataset.id);return b[0]==='retry'&&b[1]==='ad-rescue'}),'the way on without an ad comes first');await shot(p,'spent');
 await p.evaluate(()=>stub.result='skipped');await tap(p,'ad-rescue');await idle(p);assert.equal(await mode(p),'spent');assert.equal(await p.evaluate(()=>run.hp),0);await words(p);
 // Closing the app on that screen, or during the ad, brings it back.
 await p.reload();await p.waitForFunction(()=>typeof frame==='function');await p.evaluate(()=>restoreTrip());assert.equal(await mode(p),'spent','kept');
 await p.evaluate(()=>stub.result='paid');await tap(p,'ad-rescue');await p.waitForFunction(()=>mode==='play');assert.deepEqual(await p.evaluate(()=>[run.i,run.hp,run.rope>=1,run.saved]),[60,2,true,1]);await shot(p,'rescued');
 assert.equal(await fall(p,70),'lost','once a hike');assert.equal(await p.evaluate(()=>save.trip),undefined);
 // Trying again while the ad is still open starts a clean hike, and the late reward changes nothing.
 await hike(p);await fall(p,70);await p.evaluate(()=>stub.hold=true);const plays=await p.evaluate(()=>save.plays);await tap(p,'ad-rescue');assert.equal(await has(p,'ad-rescue'),0);await tap(p,'retry');await p.evaluate(()=>{stub.hold=false;stub.go()});await idle(p);assert.deepEqual(await p.evaluate(()=>[mode,run.i,!!run.saved,save.plays]),['play',0,false,plays+1]);
 await hike(p);await fall(p,70);await tap(p,'ad-end');assert.equal(await mode(p),'lost');await hike(p);await fall(p,70);assert.equal(await p.evaluate(()=>gameBack()),true);assert.equal(await mode(p),'lost','back ends it');
 // Inside the Grand Traverse a rescue keeps the traverse; ending it ends the traverse.
 await p.evaluate(()=>{save.wins=3;save.seorakWins=1;save.hallaWins=1;save.keeper={left:3,held:true};save.tour={n:1,score:9,steps:108,miss:1,hp:2,rope:1};delete save.gifts;Tour.go();run.route='forest';run.power='boots';generate(13,24);generate(25,topStep())});assert.deepEqual(await p.evaluate(()=>[run.hp,run.rope]),[4,3],'backpack joins the traverse');
 await fall(p,80);await words(p);assert.equal(await has(p,'retry'),0);await tap(p,'ad-rescue');await p.waitForFunction(()=>mode==='play');assert.equal(await p.evaluate(()=>run.tour.n),1);await fall(p,100);assert.equal(await p.evaluate(()=>save.tour),undefined);
 // Acorns double once, stay doubled after the photo, and only where a result is shown.
 await hike(p);await win(p);const [n0,r]=await p.evaluate(()=>[save.nuts,run.reward]);await words(p);await p.locator('[data-id=ad-nuts]').scrollIntoViewIfNeeded();await shot(p,'win');assert.equal(await p.locator('.gift').count(),1,'one offer');
 await tap(p,'ad-nuts');await idle(p);assert.equal(await p.evaluate(()=>save.nuts),n0+r);assert.equal(await has(p,'ad-nuts'),0);await words(p);await p.evaluate(()=>{screens('photo');screens('win')});assert.equal(await has(p,'ad-nuts'),0);
 // Six gifts a day, then silence until tomorrow.
 await p.evaluate(()=>{save.gifts={day:dayKey(),n:6};save.keeper={left:0,on:true};screens('routes')});assert.equal(await has(p,'ad-pack'),0,'daily limit');await hike(p);assert.equal(await fall(p,70),'lost');await p.evaluate(()=>{save.gifts.day--;screens('routes')});assert.equal(await has(p,'ad-pack'),1,'next day');
 // Nothing loaded, no button. A broken save field is ignored.
 await p.evaluate(()=>{stub.ready=false;screens('routes')});assert.equal(await has(p,'ad-pack'),0);await p.evaluate(()=>{stub.ready=true;save.keeper='x';save.gifts=7;save.plays=-1;screens('routes')});await p.evaluate(()=>{save.plays=9;save.keeper={left:0,on:true};delete save.gifts});
 // The switch hides every offer.
 await p.evaluate(()=>{screens('home');Settings.open()});await shot(p,'settings');assert(await p.evaluate(()=>{const q=document.querySelector('#settings .panel'),r=q.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&q.scrollWidth<=q.clientWidth+1}),'settings fit');
 await p.click('[data-set=offers]');assert.equal(await p.evaluate(()=>{Settings.close();screens('routes');return save.offers}),false);assert.equal(await has(p,'ad-pack'),0);await hike(p);assert.equal(await fall(p,70),'lost');await hike(p);await win(p);assert.equal(await has(p,'ad-nuts'),0);
 // A pass owner: the same gifts, no ad, the same limits, even with nothing loaded.
 p=await open(true,{wins:3,plays:9,keeper:{left:0,on:true}});await p.evaluate(()=>{stub.ready=false;screens('routes')});assert(!(await p.textContent('[data-id=ad-pack]')).includes('▶'));await words(p);await tap(p,'ad-pack');assert.equal(await p.evaluate(()=>save.keeper.held),true);
 await hike(p);await fall(p,70);await words(p);await tap(p,'ad-rescue');assert.equal(await mode(p),'play');await hike(p);await win(p);await words(p);await tap(p,'ad-nuts');assert.deepEqual(await p.evaluate(()=>[stub.shown,save.gifts.n]),[0,3]);await shot(p,'owner');await p.evaluate(()=>{save.gifts.n=6});await hike(p);assert.equal(await fall(p,70),'lost','owner limit');
 // The web and PC: no ads, no offers, no switch.
 p=await open(null,{wins:3,plays:9,keeper:{left:0,on:true}});await p.evaluate(()=>screens('routes'));assert.equal(await p.locator('.gift').count(),0);await hike(p);assert.equal(await fall(p,70),'lost');await hike(p);await win(p);assert.equal(await p.locator('.gift').count(),0);await p.evaluate(()=>{screens('home');Settings.open()});assert.equal(await p.locator('[data-set=offers]').count(),0);
 for(const q of all){assert.deepEqual(q.E,[]);await q.context().close()}console.log('PASS',w+'x'+h,lang)};
for(const r of await Promise.allSettled([[360,640,'ko'],[320,568,'en'],[844,390,'zh']].map(one)))if(r.status==='rejected'){bad=1;console.log('FAIL',r.reason.stack.slice(0,900))}
await b.close();srv.close();process.exitCode=bad})();
