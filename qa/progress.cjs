// Defeat screen progress, the wind reading clear of the place-name band, and panels that stay inside tablet and phone windows.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build61/progress');fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});let bad=0;
const one=async([w,h,lang])=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>E.push(e.stack));
 const load=async()=>{await p.goto(srv.url);await p.evaluate(l=>localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,wins:12,seorakWins:3,hallaWins:2,jiriWins:1,wolWins:1,guided:true,sound:false,nuts:900,lang:l})),lang);await p.reload();await p.waitForTimeout(500)};
 const inside=(sel,name)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>e.offsetWidth).map(e=>{const q=e.getBoundingClientRect();return [q.left>=-1&&q.right<=innerWidth+1&&q.top>=-1&&q.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1,e.className||e.id||e.dataset.id,Math.round(q.left),Math.round(q.right),Math.round(q.top),Math.round(q.bottom)]}).filter(r=>!r[0]),sel).then(r=>assert.deepEqual(r,[],name+' '+w));
 await load();await inside('#foot,#bar,#foot button','home');
 for(const id of ['hero','rangeHub','lantern','daily','book','settings','town']){await load();assert(await p.evaluate(id=>{const e=document.querySelector(`[data-id=${id}]`);e?.click();return !!e},id),id);await p.waitForTimeout(450);await p.screenshot({path:`${out}/${w}-${id}.png`});if(id==='lantern')await p.evaluate(()=>{for(const e of document.querySelectorAll('.ltCard b')){const r=document.createRange();r.selectNodeContents(e);if(r.getClientRects().length>1||r.getBoundingClientRect().width>e.parentElement.getBoundingClientRect().width)throw Error('mountain name broken '+e.innerText)}});await inside(id==='town'?'#hamlet header,#hamlet footer,#hamlet header button,#hamlet footer button':'.panel',id)}
 // Three tries on one mountain: first, worse, better.
 const fall=i=>p.evaluate(i=>{start(false,false,true);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=i;run.hp=1;run.rope=0;run.camped=true;screens('play');miss();const e=ui.querySelector('.climbed');return {mode,reach:save.reach[1],mark:e?.querySelector('u')?.style.left||'',bar:e.querySelector('i').style.width,camps:e.querySelectorAll('s').length,t:ui.innerText}},i);
 await load();let r=await fall(30);assert.equal(r.mode,'lost');assert.equal(r.reach,30);assert.equal(r.mark,'');assert.equal(r.bar,(30/114*100).toFixed(1)+'%');assert.equal(r.camps,3);
 r=await fall(26);assert.equal(r.reach,30);assert.equal(r.mark,(30/114*100).toFixed(1)+'%');assert(/88/.test(r.t),r.t);
 r=await fall(65);await p.waitForTimeout(200);r.t=await p.evaluate(()=>ui.innerText);assert.equal(r.reach,65);assert(/가장 높이|highest yet|刷新/.test(r.t),r.t);if(lang!=='ko')assert(!/[가-힣]/.test(r.t),'untranslated '+r.t);
 await inside('.panel,.panel button','lost');await p.screenshot({path:`${out}/${w}-lost.png`});
 await p.reload();await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>save.reach[1]),65,'kept');
 // The wind reading and the band are drawn on the canvas: record where.
 const y=await p.evaluate(async()=>{start(false,false,false,true);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());for(let i=26;i<100;i++){run.i=run.cam=i;run.land=clock;screens('play');if(drift()&&!grip()&&!lift())break}
  const o=c.fillText,y=[];c.fillText=function(s,x,v){if(/[◀▶] ?|\d$/.test(s)&&/바람|Wind|风/.test(s))y.push(v);return o.apply(this,arguments)};RangeFx.heading('A','B');await new Promise(r=>setTimeout(r,400));c.fillText=o;return [y.length?Math.min(...y):0,H*.2+24]});
 assert(y[0]-14>=y[1],'wind under band '+y);
 assert.deepEqual(E,[]);console.log('PASS',w+'x'+h,lang);await c.close()};
for(const r of await Promise.allSettled([[360,640,'ko'],[320,568,'en'],[800,1280,'zh'],[720,960,'en'],[1280,800,'ko'],[1920,1080,'ko']].map(one)))if(r.status==='rejected'){bad=1;console.log('FAIL',r.reason.message.slice(0,500))}
await b.close();srv.close();process.exitCode=bad})();
