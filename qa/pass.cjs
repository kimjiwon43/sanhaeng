// The one-time pass with a pretend store: locked, cancelled, pending, offline, bought, restored, refunded, and the web without a store.
const {chromium}=require('playwright-core');const ok=(c,m)=>{if(!c)throw Error(m)};
const fake=owned=>{const s=globalThis.shopLog={owned,calls:[],answer:null};globalThis.SanhaengShop={state:()=>JSON.stringify({owned:s.owned,price:'₩3,300',note:''}),buy(){s.calls.push('buy');s.go?.('buy')},restore(){s.calls.push('restore');s.go?.('restore')}}};
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
const seed=l=>{const best={};for(let k=0;k<5;k++)for(let r=0;r<3;r++)best[k*10+r]={score:9000,medal:0,time:200,rank:1};save.lang=l;save.sound=false;save.introSeen=true;save.traverse={trips:{},best,last:0};store()};
const open=async(shop,w,h,l)=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();p.E=[];p.on('pageerror',e=>p.E.push(e.message));if(shop!==null)await p.addInitScript(fake,shop);await p.goto(srv.url+'?qa');await p.evaluate(seed,l);return p};
const tap=(p,id)=>p.click(`[data-id="${id}"]`),mode=p=>p.evaluate(()=>mode),tell=(p,o)=>p.evaluate(o=>Pass.update(o),o);
await Promise.all([[390,780,'ko'],[320,568,'en'],[844,390,'zh']].map(async([w,h,l])=>{
 let p=await open(false,w,h,l);
 for(let k=0;k<5;k++){await p.evaluate(k=>Traverse.act('rangeK'+k),k);ok(await p.evaluate(()=>[...document.querySelectorAll('.rgTrails button')].filter(b=>b.textContent.includes('🔒')).length)===7,'seven locks');await tap(p,'rangeR3');ok(await mode(p)==='rangePass','gate '+k);ok(!await p.evaluate(k=>save.traverse.trips[k],k),'no trip')}
 ok((await p.textContent('[data-id=rangeBuy]')).includes('3,300'),'price');
 const over=await p.evaluate(()=>{const q=document.querySelector('.panel'),r=q.getBoundingClientRect();return [r.left<0,r.right>innerWidth,r.top<0,r.bottom>innerHeight,q.scrollWidth>q.clientWidth+1].some(Boolean)});ok(!over,'panel fits');
 await p.screenshot({path:`Build57/pass-${w}.png`});
 await tap(p,'rangeBuy');await tap(p,'rangeBuy');ok(await p.evaluate(()=>shopLog.calls.join())==='buy','one request');
 await tell(p,{owned:false,note:''});ok(await mode(p)==='rangePass'&&!await p.$('.passNote'),'cancel');
 for(const n of ['pending','offline','failed']){await tap(p,'rangeBuy');await tell(p,{owned:false,note:n});ok(await p.$('.passNote'),n)}
 await tap(p,'rangeRestore');await tell(p,{owned:false,note:'none'});ok(await p.$('.passNote'),'none');
 await p.evaluate(()=>gameBack());ok(await mode(p)==='rangeList','back');
 await tap(p,'rangeR0');ok(await mode(p)==='rangePlay','free trail');
 await tell(p,{owned:true,price:'₩3,300',note:''});ok(await mode(p)==='rangePlay','a late answer never interrupts a climb');
 await p.evaluate(()=>{save.traverse.trips={};Traverse.act('rangeList')});await tap(p,'rangeR3');ok(await mode(p)==='rangePlay','opened');
 ok(!await p.evaluate(()=>JSON.stringify(save).match(/owned|full_pass/)),'not in the save');
 await tell(p,{owned:false,note:''});await p.evaluate(()=>{save.traverse.trips={};Traverse.act('rangeR3')});ok(await mode(p)==='rangePass','refund locks');
 await tap(p,'rangeBuy');await tell(p,{owned:true,note:''});ok(await mode(p)==='rangeList','buy returns to the list');
 await p.evaluate(()=>{screens('home');Settings.open()});ok(await p.$('[data-set=pass][aria-pressed=true]'),'settings row');ok(!p.E.length,p.E[0]);await p.context().close();
 p=await open(true,w,h,l);await p.evaluate(()=>{Traverse.act('rangeK2');Traverse.act('rangeR3')});ok(await mode(p)==='rangePlay','owner offline');await p.context().close();
 p=await open(null,w,h,l);await p.evaluate(()=>{Traverse.act('rangeK2');Traverse.act('rangeR3')});ok(await mode(p)==='rangePlay','web stays open');await p.evaluate(()=>{screens('home');Settings.open()});ok(!await p.$('[data-set=pass]'),'no shop row on the web');ok(!p.E.length,p.E[0]);await p.context().close();
 console.log('PASS',w+'x'+h,l)}));
await b.close();srv.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)})
