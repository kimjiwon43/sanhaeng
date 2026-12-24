// Play statistics against a pretend collector: real taps, falls, offline, refusal, the switch, Europe, and silence without a key. node qa/metrics.cjs
const http=require('node:http'),assert=require('node:assert'),{chromium}=require('playwright-core');
(async()=>{let got=[],raw=[],status=200;
const sink=http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d).on('end',()=>{r.setHeader('Access-Control-Allow-Origin','*');r.setHeader('Access-Control-Allow-Headers','*');if(q.method==='POST'){raw.push(s);if(status===200)got.push(...JSON.parse(s).batch)}r.writeHead(q.method==='POST'?status:200).end('{}')})});
await new Promise(d=>sink.listen(0,'127.0.0.1',d));const url='http://127.0.0.1:'+sink.address().port+'/batch/';
const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
const open=async({key='phc_test',tz='Asia/Seoul',shop,native,q='',size=[390,780]}={})=>{const c=await b.newContext({viewport:{width:size[0],height:size[1]},timezoneId:tz}),p=await c.newPage();p.setDefaultTimeout(5000);p.E=[];p.on('pageerror',e=>p.E.push(e.message));
 await p.addInitScript(([key,url,shop,native])=>{if(key)globalThis.METRICS_TEST={key,url};
  if(shop)globalThis.SanhaengShop={state:()=>JSON.stringify({owned:false,price:'₩1,100',note:''}),buy(){},restore(){}};
  if(native){globalThis.sent=[];globalThis.SanhaengMetrics={send(id,body){sent.push(body);setTimeout(()=>Metrics.answer(id,200),10)}}}},[key,url,shop,native]);
 await p.goto(srv.url+q);await p.waitForTimeout(400);await p.evaluate(()=>{save.introSeen=true;store();Intro.active()&&document.querySelector('#intro,.intro')?.remove()});await p.reload();await p.waitForTimeout(400);return p};
const flush=async p=>{await p.evaluate(()=>Metrics.flush());await p.waitForTimeout(250)},queue=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sanhaeng2.metrics')||'{}').queue?.length||0);
const names=()=>got.map(e=>e.event),last=n=>got.filter(e=>e.event===n).at(-1)?.properties;
// A new player: start by the real button, then let every ledge go wrong until the hike is lost.
let p=await open({shop:true});await p.click('[data-id=routes]');if(await p.$('[data-id=start]'))await p.click('[data-id=start]');assert.equal(await p.evaluate(()=>mode),'play');
await p.evaluate(async()=>{for(let n=0;n<40&&mode==='play';n++){miss('rock');await new Promise(r=>setTimeout(r,5))}});assert.equal(await p.evaluate(()=>mode),'lost');
await flush(p);assert(last('app_open').fresh);assert.equal(last('hike_start').kind,'first');assert.equal(last('hike_lost').why,'rock');assert.equal(last('hike_lost').mountain,'bukhansan');assert(last('hike_lost').misses>0);assert.equal(await queue(p),0,'sent ones leave');
// Five Ranges: fall by waiting on moving ground is slow, so jump badly through the real engine with taps.
await p.evaluate(()=>{save.guided=true;save.wins=1;store();Traverse.act('rangeK0');Traverse.act('rangeR0')});
for(let n=0;n<60&&await p.evaluate(()=>mode==='rangePlay');n++){await p.mouse.move(195,560);await p.mouse.down();await p.waitForTimeout(n%2?60:500);await p.mouse.up();await p.waitForTimeout(500);if(got.length&&n%8===7){await flush(p);if(names().includes('range_out'))break}}
await flush(p);assert.equal(last('range_start').trail,1);assert(last('range_fall').why,'reason');assert(Number.isInteger(last('range_fall').ledge));console.log('falls',names().filter(n=>n==='range_fall').length,JSON.stringify(last('range_fall')),'out',!!last('range_out'));
await p.evaluate(()=>{if(mode==='rangePlay')Traverse.back();Traverse.act('rangeDiscard');Traverse.act('rangeErase')});
// The pass: one view, one tap, the answer. Redrawing the page is not another view.
await p.evaluate(()=>{for(let r=0;r<3;r++)save.traverse.best[r]={score:9000,medal:0,time:200,rank:1};Traverse.act('rangeList');Traverse.act('rangeR3')});
await p.click('[data-id=rangeBuy]');await p.evaluate(()=>Pass.update({owned:false,note:''}));await p.click('[data-id=rangeBuy]');await p.evaluate(()=>Pass.update({owned:true,note:''}));await p.evaluate(()=>Pass.update({owned:true,note:''}));await flush(p);
assert(last('range_quit'));assert.equal(names().filter(n=>n==='pass_view').length,1);assert.equal(names().filter(n=>n==='pass_tap').length,2);assert.deepEqual(got.filter(e=>e.event==='pass_buy').map(e=>e.properties.result),['cancel','owned']);
// Privacy: one random number, no profile, no place, nothing else about the person.
const allowed=/^(distinct_id|\$process_person_profile|\$geoip_disable|game|session|edition|version|lang|day|mountain|kind|rough|ledge|top|secs|misses|score|why|trail|rope|ad|from|what|result|price|fresh|wins|paid|falls|rank|again|place|board|steps|best)$/;
for(const e of got){assert.equal(e.properties.$process_person_profile,false);assert.equal(e.properties.$geoip_disable,true);assert.match(e.properties.distinct_id,/^[0-9a-f-]{36}$/);for(const k in e.properties)assert.match(k,allowed)}
assert.equal(new Set(got.map(e=>e.properties.distinct_id)).size,1);assert(!await p.evaluate(()=>JSON.stringify(save).includes(JSON.parse(localStorage.getItem('sanhaeng2.metrics')).id)),'not in the save');
// Offline and busy servers keep the queue, a refusal drops it, and it never grows without end.
status=503;await p.evaluate(()=>Metrics.log('app_open'));await flush(p);assert.equal(await queue(p),1,'kept');status=200;await flush(p);assert.equal(await queue(p),0);
status=401;await p.evaluate(()=>Metrics.log('app_open'));await flush(p);assert.equal(await queue(p),0,'refused');status=503;await p.evaluate(()=>{for(let i=0;i<400;i++)Metrics.log('app_open')});assert.equal(await queue(p),300,'cap');status=200;
// The switch: off empties and forgets everything.
await p.evaluate(()=>{screens('home');Settings.open()});await p.waitForTimeout(600);await p.screenshot({path:'Build63/metrics-settings.png'});await p.click('[data-set=metrics]');assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('sanhaeng2.metrics'))),{queue:[],on:false});
let n=raw.length;await p.evaluate(()=>Metrics.log('app_open'));await flush(p);assert.equal(raw.length,n,'off is silent');await p.reload();await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>Metrics.on),false,'stays off');assert.deepEqual(p.E,[]);
for(const o of [{tz:'Europe/Berlin'},{key:''},{q:'?qa'}]){n=raw.length;const x=await open(o);await x.evaluate(()=>screens('home'));await x.click('[data-id=routes]');await flush(x);assert.equal(raw.length,n,JSON.stringify(o));assert.equal(await x.evaluate(()=>Metrics.on),false);assert.deepEqual(x.E,[]);
 if(o.tz){await x.evaluate(()=>{screens('home');Settings.open()});await x.click('[data-set=metrics]');await flush(x);assert(raw.length>n,'a yes starts it')}else{assert(!await x.evaluate(()=>localStorage.getItem('sanhaeng2.metrics')));await x.evaluate(()=>Settings.open());assert(!await x.$('[data-set=metrics]'))}}
// Good endings, played by the real engine: a summit, a Five Ranges trail, both kinds of ad.
p=await open();await p.evaluate(()=>{globalThis.SanhaengAds={can:()=>true,rewarded:async()=>'paid',interstitial:async()=>false,prepare(){}};start();run.i=20;finish(true)});await flush(p);
assert.equal(last('hike_win').ledge,20);assert(!('why' in last('hike_win')));
const won=await p.evaluate(()=>{save.guided=true;save.traverse={trips:{},best:{},last:0};Traverse.act('rangeK0');Traverse.act('rangeR0');Traverse.game.a.i=95;Traverse.pause();Traverse.act('rangeResume');const g=Traverse.game;g.a.hp=3;g.a.ropes=3;let n=0;while(mode==='rangePlay'&&n++<200000){if(g.state==='ready'&&g.meter().ok&&Math.abs(g.meter().path-g.meter().goal)<8)Traverse.down('q'),Traverse.up('q');Traverse.tick(1/120)}return mode});assert.equal(won,'rangeWin');
await p.click('[data-id=rangeGift]');await p.waitForTimeout(200);await flush(p);assert.equal(last('range_win').mountain,'bukhansan');assert.equal(last('range_win').again,false);assert.deepEqual([last('ad').kind,last('ad').result,last('ad').place],['rewarded','paid','rangeWin']);
await p.evaluate(()=>{const real=Date.now;Date.now=()=>real()+3e5;Ads.won();Ads.won();Ads.won();Ads.between(()=>{})});await p.waitForTimeout(200);await flush(p);assert.equal(last('ad').kind,'interstitial');assert.equal(last('ad').result,'none');assert.deepEqual(p.E,[]);
// A lantern board solved with the game's own hints.
await p.evaluate(()=>{Lantern.act('ltStage0');const d={'↑':-9,'→':1,'↓':9,'←':-1},K={'-9':'ArrowUp','1':'ArrowRight','9':'ArrowDown','-1':'ArrowLeft'};for(let n=0;n<60&&mode==='ltBoard';n++){Lantern.act('ltHint');const t=[...document.querySelectorAll('.ltBoard *')].filter(e=>!e.children.length).map(e=>e.textContent.trim()).find(t=>t in d);dispatchEvent(new KeyboardEvent('keydown',t?{code:K[d[t]]}:{code:'Space'}))}});
assert.equal(await p.evaluate(()=>mode),'ltClear');await flush(p);assert.equal(last('lantern_clear').board,1);assert.equal(last('lantern_clear').steps,last('lantern_clear').best);
// The Android app sends through its own bridge.
n=raw.length;p=await open({native:true,shop:true});await flush(p);assert.equal(raw.length,n);const sent=await p.evaluate(()=>JSON.parse(sent[0]));assert.equal(sent.batch[0].properties.edition,'android');assert.equal(sent.batch[0].properties.version,'63');assert.equal(await queue(p),0);
for(const [w,h] of [[320,568],[844,390]]){const x=await open({size:[w,h],shop:true});await x.evaluate(()=>{screens('home');Settings.open()});const s=await x.evaluate(()=>{const q=document.querySelector('#settings .panel'),r=q.getBoundingClientRect();return [r.top>=0,r.bottom<=innerHeight,q.scrollWidth<=q.clientWidth+1]});await x.waitForTimeout(600);await x.screenshot({path:`Build63/metrics-${w}.png`});assert.deepEqual(s,[true,true,true],w+' fits')}
assert.deepEqual(p.E,[]);console.log('PASS metrics',got.length,'events',[...new Set(names())].join(' '));await b.close();srv.close();sink.close()})().catch(e=>{console.error('FAIL',e.stack.slice(0,600));process.exit(1)});
