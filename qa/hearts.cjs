// Hearts: a new player sees the village menu and ten hearts, each play uses one, time and acorns bring them back; hits and falls cost what they say.
process.env.HEARTS=1;const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build65/hearts');fs.mkdirSync(out,{recursive:true});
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
 // Struck: health. Fell: rope first, then health.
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
 assert(await p.evaluate(()=>['heart-1','heart-5'].every(i=>ui.querySelector(`[data-id=${i}]`).disabled)),'cannot afford');await look('hearts');
 await p.evaluate(()=>{const q=save.hearts.n;Traverse.act('rangeK0');Traverse.act('rangeR0');if(save.hearts.n!==q-1)throw Error('range costs one');screens('home');Traverse.act('rangeK0');Traverse.act('rangeResume');if(save.hearts.n!==q-1)throw Error('range resume')});
 // Zones and length of every mountain.
 const tops=await p.evaluate(()=>{delete save.traverse;const o=[];for(let k=0;k<5;k++){delete save.trip;save.hearts={n:9,at:Date.now()};start(false,false,k===1,k===2,k===3,k===4);run.route='forest';generate(13,24);generate(25,topStep());o.push([topStep(),ledges(k),new Set([...Array(topStep()+1).keys()].map(zone)).size])}return o});
 for(const [a,b2,z] of tops){assert.equal(a,b2);assert(z>=7,'zones '+z)}assert.deepEqual(tops.map(t=>t[0]),[144,150,153,156,147]);
 assert.deepEqual(E,[]);console.log('PASS',w+'x'+h,lang);await c.close()};
for(const r of await Promise.allSettled([[360,640,'ko'],[320,568,'en'],[844,390,'zh']].map(one)))if(r.status==='rejected'){bad=1;console.log('FAIL',r.reason.message.slice(0,700))}
await b.close();srv.close();process.exitCode=bad})();
