// Long hikes: length, rest stops on small screens in three languages, resuming at a rest, a fall back to it, and older saved hikes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright-core');
const out=path.resolve(__dirname,'../Build57/long');fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});let bad=0;
const run1=async([w,h,lang])=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.on('pageerror',e=>E.push(e.stack));
 await p.goto(srv.url);await p.evaluate(l=>localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,wins:5,seorakWins:1,hallaWins:1,jiriWins:1,wolWins:1,guided:true,sound:false,lang:l})),lang);await p.reload();await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const o=[];for(let k=0;k<5;k++){start(false,false,k===1,k===2,k===3,k===4);run.route='forest';generate(13,24);generate(25,topStep());const a=run,rests=[];for(let i=0;i<=topStep();i++){if(rest(i))rests.push(i);const l=a.levels[i];if(!l||!Number.isFinite(l.x)||Math.abs(l.x)>125||!(l.w>=40))o.push(['bad ledge',k,i,l]);if(rest(i)&&(l.hz||l.crack||l.moving||l.fork||l.bridge||l.w<150))o.push(['unsafe rest',k,i])}
  let quiet=0;for(let i=43;i<Ridge.base(a);i++)if(gripAt(i)||lift(i)||groveAt(i)||a.levels[i].bridge||a.levels[i].fork||a.levels[i].hz)quiet++;o.push([topStep(),rests.join(),quiet>10,new Set(rests.map(zone)).size])}return o});
 assert.deepEqual(r,[[144,'42,60,78,96,114',true,5],[150,'42,60,78,96,114',true,5],[153,'42,60,78,96,114,132',true,5],[156,'42,60,78,96,114,132',true,6],[147,'42,60,78,96,114',true,5]]);
 // Land on a rest through the real landing code.
 await p.evaluate(()=>{start(false,false,false,false,true);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=59;run.hp=2;run.rope=0;run.camped=true;run.land=clock;fly=null;screens('play');fly={x:0,end:pos(60,clock+.01),t:.99,time:clock+.01}});
 await p.waitForFunction(()=>mode==='rest',null,{timeout:5000});await p.waitForTimeout(300);await p.screenshot({path:`${out}/${lang}-${w}.png`});
 const s=await p.evaluate(()=>({hp:run.hp,rope:run.rope,camped:run.camped,t:ui.innerText,fit:[...ui.querySelectorAll('button')].every(e=>{const q=e.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&q.width>0&&e.scrollWidth<=e.clientWidth+1})}));
 assert.equal(s.hp,3);assert.equal(s.rope,1);assert.equal(s.camped,false);assert(s.fit,'buttons fit');if(lang!=='ko')assert(!/[가-힣]/.test(s.t),'untranslated '+s.t);
 await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>restoreTrip());assert.equal(await p.evaluate(()=>mode+run.i),'rest60','resume at rest');
 await p.click('[data-id=rest-cord]');assert.deepEqual(await p.evaluate(()=>[mode,run.rope]),['play',2]);
 // Falling later returns here once, then ends the hike.
 await p.evaluate(()=>{run.i=run.cam=65;run.hp=1;run.rope=0;miss()});assert.deepEqual(await p.evaluate(()=>[mode,run.i,run.hp,run.camped]),['play',60,2,true]);
 await p.evaluate(()=>{run.i=run.cam=65;run.hp=1;run.rope=0;miss()});assert.equal(await p.evaluate(()=>mode),'lost');
 // A hike saved before this build keeps its old length and has no rests.
 const old=await p.evaluate(()=>{start(false,false,true);delete run.long;run.plan.length=61;run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=41;checkpoint('play');restoreTrip();return [topStep(),Ridge.base(run),rest(42),mode,run.i,run.levels.length>=61]});
 assert.deepEqual(old,[60,42,false,'play',41,true]);
 for(const i of [50,70,100,130]){await p.evaluate(i=>{start(false,false,false,false,false,true);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=i;run.land=clock;run.hp=9;screens('play')},i);await p.waitForTimeout(350);await p.screenshot({path:`${out}/${lang}-wol${i}.png`})}
 assert.deepEqual(E,[]);console.log('PASS',w+'x'+h,lang);await c.close()};
for(const r of await Promise.allSettled([[360,640,'ko'],[320,568,'en'],[844,390,'zh']].map(run1)))if(r.status==='rejected'){bad=1;console.log('FAIL',r.reason.stack)}
await b.close();srv.close();process.exitCode=bad})();
