// Daily stamps, legendary companions, each hiker's strength and gear: prices, limits, clocks, effects in both modes, saves, and every screen in three languages.
process.env.STAMP=1;const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build72/growth');fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});let bad=0;
const one=async([w,h,lang])=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>E.push(e.stack));
 await p.addInitScript(()=>{const s=globalThis.stub={result:'paid',shown:0};globalThis.SanhaengAdMob={ready:()=>true,show(k){s.shown++;setTimeout(()=>AdMob.answer(k,s.result),30)},privacyNeeded:()=>false,privacy(){}}});
 const boot=async s=>{await p.goto(srv.url);await p.evaluate(s=>localStorage.setItem('san2.bukhan.1',JSON.stringify(s)),{introSeen:true,sound:false,lang,...s});await p.reload();await p.waitForFunction(()=>typeof frame==='function')};
 const mode=()=>p.evaluate(()=>mode),tap=id=>p.locator(`[data-id="${id}"]`).click(),has=id=>p.locator(`[data-id="${id}"]`).count(),idle=()=>p.waitForFunction(()=>!Ads.busy());
 const look=async n=>{const r=await p.evaluate(()=>{const e=ui.querySelector('.panel'),q=e.getBoundingClientRect();return {t:ui.innerText,ok:e.scrollWidth<=e.clientWidth+1&&q.left>=0&&q.right<=innerWidth&&q.top>=-1&&q.bottom<=innerHeight+1&&[...e.querySelectorAll('button,.stampCard div')].every(x=>x.scrollWidth<=x.clientWidth+1)}});assert(r.ok,n+' fits');assert(!/undefined|NaN/.test(r.t),r.t);if(lang!=='ko')assert(!/[가-힣]/.test(r.t),n+' untranslated '+r.t);await p.screenshot({path:`${out}/${lang}-${n}.png`})};
 // New players climb first; everyone else sees the card once a day.
 await boot({});assert.equal(await mode(),'home');
 await boot({wins:1,guided:true});assert.equal(await mode(),'stamp');await look('stamp');
 const have=()=>p.evaluate(()=>[save.nuts||0,save.shards||0,save.hearts?.n??10,save.wood||0]);const a=await have();
 await tap('stamp-take');const z=await have();assert.deepEqual([z[0]-a[0],z[1]-a[1]],[30,1]);await p.evaluate(()=>Legends.act('stamp-take'));assert.deepEqual(await have(),z,'once a day');
 await p.evaluate(()=>stub.result='skipped');await tap('ad-stamp');await idle();assert.deepEqual(await have(),z,'skipped pays nothing');
 await p.evaluate(()=>stub.result='paid');await tap('ad-stamp');await idle();assert.equal((await have())[0]-z[0],30);assert.equal(await has('ad-stamp'),0,'once more only');await look('stamped');
 await p.reload();await p.waitForFunction(()=>typeof frame==='function');assert.equal(await mode(),'home','not again today');
 // Skipped days keep the place on the card, a clock set back gives nothing, a week pays 12 shards.
 const total=await p.evaluate(()=>{save.stamp={day:0,n:0};save.shards=0;for(let i=0;i<7;i++){save.stamp.day=dayKey()-1-(i%3);screens('stamp');Legends.act('stamp-take')}return [save.stamp.n,save.shards,save.wood,save.ore]});assert.deepEqual(total,[7,12,3,3]);
 assert.equal(await p.evaluate(()=>{save.stamp.day=dayKey()+3;return Legends.due()}),false);await p.evaluate(()=>{save.stamp.day=dayKey()-1;screens('stamp')});await look('week2');
 // Companions: only with enough shards, paid once, one at a time.
 await p.evaluate(()=>{save.shards=14;screens('legends')});assert(await p.locator('[data-id=legend-haetae]').isDisabled());await p.evaluate(()=>{Legends.act('legend-haetae')});assert.equal(await p.evaluate(()=>save.legends),undefined);
 await p.evaluate(()=>{save.shards=95;screens('legends')});for(const [id,n] of [['haetae',80],['tiger',50],['phoenix',0]]){await tap('legend-'+id);assert.deepEqual(await p.evaluate(()=>[save.legend,save.shards]),[id,n])}await look('legends');
 await tap('legend-phoenix');assert.equal(await p.evaluate(()=>save.legend),'');assert.equal(await p.evaluate(()=>new Set(Legends.list.map(l=>{const v=document.createElement('canvas');v.width=v.height=48;drawFriend(v.getContext('2d'),l.id,24,24,48,0,1);return v.toDataURL()})).size),3);
 // Hikers: four strengths, twelve pieces, each bought and worn apart.
 assert.equal(await p.evaluate(()=>new Set(Heroes.list.map(h=>JSON.stringify(Heroes.power(h)))).size),4);assert.equal(await p.evaluate(()=>Heroes.items.length),12);
 for(const id of ['maple','chestnut','stripe','ink']){await p.evaluate(id=>{save.hero=id;save.nuts=149;screens('gear')},id);const g=await p.evaluate(()=>Heroes.items.filter(i=>i.hero===save.hero).map(i=>i.id));assert.equal(g.length,3);
  await p.evaluate(g=>Heroes.act('gear-buy-'+g),g[0]);assert.equal(await p.evaluate(()=>save.nuts),149,'too few');await p.evaluate(()=>{save.nuts=4350;screens('gear')});
  for(const i of g)for(let n=0;n<3;n++)await tap('gear-buy-'+i);assert.equal(await p.evaluate(()=>save.nuts),0,'4,350 for a full set');assert.equal(await has('gear-buy-'+g[0]),0,'top level');await look('gear-'+id);
  const on=await p.evaluate(()=>JSON.stringify(Heroes.power()));await tap('gear-wear-'+g[1]);assert.notEqual(await p.evaluate(()=>JSON.stringify(Heroes.power())),on);await tap('gear-wear-'+g[1]);assert.equal(await p.evaluate(()=>JSON.stringify(Heroes.power())),on);
  await p.evaluate(()=>{const o=Heroes.items.find(i=>i.hero!==save.hero);save.nuts=999;const n=Heroes.level(o.id);Heroes.act('gear-buy-'+o.id);if(Heroes.level(o.id)!==n)throw Error('another hiker')})}
 await p.evaluate(()=>screens('hero'));await look('hero');
 // Effects on a hike: health, landing, blocks, the phoenix, acorns.
 const begin=(hero,legend)=>p.evaluate(([h,l])=>{delete save.trip;save.hero=h;save.legend=l;save.wins=1;save.heat={};start(false,false,false,false,false,false);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=30;run.camped=true;screens('play');return [run.hp,run.guard,JSON.stringify(run.perks)]},[hero,legend]);
 const plain=await begin('ink',''),nut=await begin('chestnut','tiger');assert.equal(nut[0]-plain[0],2);assert.equal(nut[1],3);
 const hit=o=>p.evaluate(o=>{Object.assign(run,{rope:0,...o});miss('rock');return [mode,run.hp,run.guard]},o);
 assert.deepEqual(await hit({hp:2}),['play',2,2],'blocked');assert.deepEqual(await hit({hp:2,guard:0}),['play',1,0]);
 await begin('ink','phoenix');assert.deepEqual(await hit({hp:1}),['play',2,0],'phoenix');assert.equal((await hit({hp:1}))[0],'spent','only once');
 const wide=h=>begin(h,'').then(()=>p.evaluate(()=>landingWidth({w:80})));assert.equal(await wide('stripe')-await wide('maple'),10);
 await begin('ink','');const gain=await p.evaluate(()=>{Math.random=()=>.5;run.i=run.cam=topStep();const a=save.nuts,r=run;finish(true);return [r.reward,save.nuts-a>=r.reward]});assert(gain[1]);
 // And on a range trail; an extra heart survives a save and a reload.
 await p.evaluate(()=>{save.hero='chestnut';save.legend='haetae';save.traverse={trips:{},best:{},last:0};Traverse.act('rangeK0');Traverse.act('rangeR0');store()});assert.deepEqual(await p.evaluate(()=>[Traverse.game.a.hp,Traverse.game.a.guard]),[4,4]);
 await p.waitForTimeout(300);await p.screenshot({path:`${out}/${lang}-range.png`});await p.reload();await p.waitForFunction(()=>typeof frame==='function');assert.equal(await p.evaluate(()=>save.traverse.trips[0].hp),4);
 for(const x of [{shards:-1},{legends:['cat']},{stamp:{day:'x',n:1}},{gear:{inkHat:9}},{gearOff:'x'}])assert(await p.evaluate(x=>{try{checkProfile({...save,...x});return false}catch{return true}},x),JSON.stringify(x));
 assert.deepEqual(E,[]);console.log('PASS',w+'x'+h,lang);await c.close()};
for(const r of await Promise.allSettled([[360,740,'ko'],[320,568,'en'],[844,390,'zh']].map(one)))if(r.status==='rejected'){bad=1;console.log('FAIL',r.reason.stack.slice(0,900))}
await b.close();srv.close();process.exitCode=bad})();
