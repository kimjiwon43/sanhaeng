// The review code opens every trail in the store app on that device only; wrong codes and the web demo stay locked. node qa/review.cjs
const fs=require('node:fs'),assert=require('node:assert'),{chromium}=require('playwright-core');
const code=fs.readFileSync(__dirname+'/../store/google-play/review-code.txt','utf8').trim();
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
const open=async(shop,demo)=>{const c=await b.newContext({viewport:{width:390,height:780}}),p=await c.newPage();p.E=[];p.on('pageerror',e=>p.E.push(e.message));
 await p.addInitScript(([s,d])=>{if(s)globalThis.SanhaengShop={state:()=>JSON.stringify({owned:false,price:'',note:''}),buy(){},restore(){}};if(d)new MutationObserver((_,o)=>{if(document.documentElement){document.documentElement.dataset.demo='';o.disconnect()}}).observe(document,{childList:true})},[shop,demo]);
 await p.goto(srv.url);await p.waitForTimeout(500);await p.evaluate(()=>{save.introSeen=true;store();screens('home')});return p};
const type=async(p,t)=>{await p.reload();await p.waitForTimeout(500);await p.click('[data-id=settings]');await p.click('[data-set=move]');await p.click('[data-move=load]');await p.fill('.mover textarea',t);await p.click('[data-move=check]');await p.waitForTimeout(400);return p.textContent('.mover [role=status]')};
const locked=p=>p.evaluate(()=>[Pass.locked(3),Pass.locked(9)].join());
let p=await open(true);assert.equal(await locked(p),'true,true');await type(p,code.slice(0,-1)+'?');assert.equal(await locked(p),'true,true');
assert.match(await type(p,' '+code+'\n'),/Review access/);assert.equal(await locked(p),'false,false');assert(!await p.evaluate(()=>Pass.owned),'not a purchase');
await p.reload();await p.waitForTimeout(400);assert.equal(await locked(p),'false,false','kept after a restart');
// The way written for the reviewers, from a new player's home screen: every trail of every range starts.
await p.waitForSelector('[data-id=rangeHub]');await p.click('[data-id=rangeHub]');
for(let k=0;k<5;k++)for(const r of [3,9]){await p.evaluate(k=>{save.traverse.trips={};Traverse.act('rangeK'+k)},k);assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.rgTrails button')].filter(b=>b.disabled||b.textContent.includes('🔒')).length),0);await p.evaluate(r=>document.querySelector('[data-id=rangeR'+r+']').click(),r);assert.equal(await p.evaluate(()=>mode),'rangePlay',k+'-'+r)}
const moved=await p.evaluate(()=>Transfer.encode());const q=await open(true);await q.evaluate(async c=>{await Transfer.decode(c)},moved);assert.equal(await locked(q),'true,true','does not travel');
const d=await open(false,true);await type(d,code);assert.equal(await locked(d),'true,true','web demo stays locked');
for(const x of [p,q,d])assert.deepEqual(x.E,[]);console.log('PASS review');await b.close();srv.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
